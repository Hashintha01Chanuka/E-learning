import { clerkClient } from '@clerk/express';
import { v2 as cloudinary } from 'cloudinary';
import Course from '../models/Course.js';
import { Purchase } from '../models/Purchase.js';
import User from '../models/User.js';
import { compressVideo } from '../utils/videoCompression.js';
import fs from 'fs';
import { promisify } from 'util';
const unlinkAsync = promisify(fs.unlink);
import nodemailer from "nodemailer";
import path from 'path';

// Update role to educator
export const updateRoleToEducator = async (req, res) => {
  try {
    const userId = req.auth.userId;
    
    await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata: {
        role: 'educator',
      },
    });

    return res.json({ success: true, message: 'You can publish a course now' });
  } catch (error) {
    console.error('Update role error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Add New Course
export const addCourse = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'Thumbnail image is required' 
      });
    }

    if (!req.body.courseData) {
      return res.status(400).json({ 
        success: false, 
        message: 'Course data is required' 
      });
    }

    const { courseData } = req.body;
    const educatorId = req.auth.userId;

    let parsedCourseData;
    try {
      parsedCourseData = JSON.parse(courseData);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course data format'
      });
    }

    // Add category validation
    if (!parsedCourseData.mainCategory || !parsedCourseData.subCategory) {
      return res.status(400).json({
        success: false,
        message: 'Both main category and sub category are required'
      });
    }

    // Process course content to ensure each lecture has either videoFile or lectureUrl
    if (parsedCourseData.courseContent) {
      parsedCourseData.courseContent.forEach(chapter => {
        if (chapter.chapterContent) {
          chapter.chapterContent = chapter.chapterContent.map(lecture => {
            // If there's no videoFile, ensure lectureUrl exists
            if (!lecture.videoFile && !lecture.lectureUrl) {
              lecture.lectureUrl = ''; // Set a default empty URL if neither exists
            }
            return lecture;
          });
        }
      });
    }

    // Add required fields
    parsedCourseData.educator = educatorId;
    parsedCourseData.isPublished = false;
    parsedCourseData.status = "pending";
    
    // Upload image to cloudinary
    const imageResult = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
      {
        folder: "course-thumbnails",
        transformation: [
          { width: 800, crop: "limit" },
          { quality: "auto" },
          { fetch_format: "auto" }
        ]
      }
    );

    parsedCourseData.courseThumbnail = imageResult.secure_url;

    // Create course in MongoDB
    const newCourse = await Course.create(parsedCourseData);

    return res.status(201).json({ 
      success: true, 
      message: 'Course submitted for review. Awaiting admin approval.',
      courseId: newCourse._id 
    });

  } catch (error) {
    console.error('Course creation error:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to create course' 
    });
  }
};

// Add new controller function for updating courses
export const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { courseData } = req.body;
    const imageFile = req.files?.['image']?.[0];
    const educatorId = req.auth.userId;

    const parsedCourseData = JSON.parse(courseData);
    
    // Verify educator owns this course
    const course = await Course.findOne({ _id: courseId, educator: educatorId });
    if (!course) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this course' });
    }

    // Validate course data
    if (!parsedCourseData.courseTitle?.trim()) {
      return res.status(400).json({ success: false, message: 'Course title is required' });
    }

    if (!parsedCourseData.courseDescription?.trim()) {
      return res.status(400).json({ success: false, message: 'Course description is required' });
    }

    if (!parsedCourseData.mainCategory?.trim()) {
      return res.status(400).json({ success: false, message: 'Main category is required' });
    }

    if (!parsedCourseData.subCategory?.trim()) {
      return res.status(400).json({ success: false, message: 'Sub category is required' });
    }

    // Update image if provided
    if (imageFile) {
      const imageUpload = await cloudinary.uploader.upload(imageFile.path);
      parsedCourseData.courseThumbnail = imageUpload.secure_url;
      await unlinkAsync(imageFile.path).catch(console.error);
    }

    // --- Fix: Clean up courseContent and lecture fields for Mongoose ---
    if (Array.isArray(parsedCourseData.courseContent)) {
      parsedCourseData.courseContent = parsedCourseData.courseContent.map(chapter => {
        // Ensure chapterContent is an array
        if (Array.isArray(chapter.chapterContent)) {
          chapter.chapterContent = chapter.chapterContent.map(lecture => {
            // Convert lectureDuration to number
            if (lecture.lectureDuration !== undefined) {
              lecture.lectureDuration = Number(lecture.lectureDuration);
            }
            // Remove videoFile if it's an object (should be a string or undefined)
            if (lecture.videoFile && typeof lecture.videoFile === 'object') {
              lecture.videoFile = '';
            }
            // Remove lectureUrl if it's an object (should be a string or undefined)
            if (lecture.lectureUrl && typeof lecture.lectureUrl === 'object') {
              lecture.lectureUrl = '';
            }
            // --- Normalize attachments ---
            if (Array.isArray(lecture.attachments)) {
              lecture.attachments = lecture.attachments.filter(att =>
                att && typeof att === 'object' &&
                typeof att.fileName === 'string' &&
                typeof att.fileType === 'string' &&
                typeof att.fileUrl === 'string'
              ).map(att => ({
                fileName: att.fileName,
                fileType: att.fileType,
                fileUrl: att.fileUrl
              }));
            } else {
              lecture.attachments = [];
            }
            // ---------------------------
            return lecture;
          });
        }
        // Ensure quizzes is an array
        if (!Array.isArray(chapter.quizzes)) {
          chapter.quizzes = [];
        }
        return chapter;
      });
    }
    // ---------------------------------------------------------------


    // Update course with all fields including categories
    const updatedCourse = await Course.findByIdAndUpdate(
      courseId,
      {
        courseTitle: parsedCourseData.courseTitle,
        courseDescription: parsedCourseData.courseDescription,
        mainCategory: parsedCourseData.mainCategory,
        subCategory: parsedCourseData.subCategory,
        coursePrice: parsedCourseData.coursePrice,
        discount: parsedCourseData.discount,
        courseContent: parsedCourseData.courseContent,
        isPublished: parsedCourseData.isPublished,
        ...(imageFile && { courseThumbnail: parsedCourseData.courseThumbnail })
      },
      { new: true }
    );
     // Notify enrolled students
    const fullCourse = await Course.findById(courseId)
      .populate('enrolledStudents', 'email name')
      .populate('educator', 'name emailSender emailPassword');

    const { educator } = fullCourse;

    if (educator.emailSender && educator.emailPassword) {
      const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: { user: educator.emailSender, pass: educator.emailPassword },
      });

      for (const student of fullCourse.enrolledStudents) {
        await transporter.sendMail({
          from: `"${educator.name}" <${educator.emailSender}>`,
          to: student.email,
          subject: `Course Updated: ${updatedCourse.courseTitle}`,
          html: `<p>Hi ${student.name},</p><p>The course <b>${updatedCourse.courseTitle}</b> has been updated. Log in to see what's new!</p>`
        });
      }
    }

    return res.json({ 
      success: true, 
      message: 'Course updated and notifications sent',
      course: updatedCourse
    });
  } catch (error) {
    console.error('Course update error:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to update course' 
    });
  }
};

// Add new controller function for deleting courses
export const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const educatorId = req.auth.userId;

    // Verify educator owns this course
    const course = await Course.findOne({ _id: courseId, educator: educatorId });
    if (!course) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to delete this course' 
      });
    }

    // Delete the course
    await Course.findByIdAndDelete(courseId);

    return res.json({ 
      success: true, 
      message: 'Course deleted successfully'
    });
  } catch (error) {
    console.error('Course deletion error:', error);
    return res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to delete course' 
    });
  }
};

// Get Educator Courses
export const getEducatorCourses = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    return res.json({ success: true, courses });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// Get Educator Dashboard Data (Total Earning, Enrolled students, No of courses)
export const educatorDashboardData = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    const totalCourses = courses.length;

    const courseIds = courses.map(course => course._id);

    const purchases = await Purchase.find({
      courseId: { $in: courseIds },
      status: 'completed',
    });

    const totalEarnings = purchases.reduce((sum, purchase) => sum + purchase.amount, 0);

    const enrolledStudentsData = [];

    for (const course of courses) {
      const students = await User.find(
        { _id: { $in: course.enrolledStudents } },
        'name imageUrl'
      );

      students.forEach(student => {
        enrolledStudentsData.push({
          courseTitle: course.courseTitle,
          student,
        });
      });
    }

    return res.json({
      success: true,
      dashboardData: {
        totalEarnings,
        enrolledStudentsData,
        totalCourses,
      },
    });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// Get Enrolled students data with Purchase data
export const getEnrolledstudentsData = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    const courseIds = courses.map(course => course._id);

    const purchases = await Purchase.find({
      courseId: { $in: courseIds },
      status: 'completed',
    })
      .populate('userId', 'name imageUrl')
      .populate('courseId', 'courseTitle');

    const enrolledStudents = purchases.map(purchase => ({
      student: purchase.userId,
      courseTitle: purchase.courseId.courseTitle,
      purchaseDate: purchase.createdAt,
    }));

    return res.json({ success: true, enrolledStudents });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// Add new controller for lecture upload
export const uploadLecture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Video file is required'
      });
    }

    if (!req.body.lectureData) {
      return res.status(400).json({
        success: false,
        message: 'Lecture data is required'
      });
    }

    let lectureData;
    try {
      lectureData = JSON.parse(req.body.lectureData);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lecture data format'
      });
    }

    // Upload video to cloudinary
    const videoResult = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
      {
        resource_type: "video",
        folder: "course-videos",
        chunk_size: 6000000,
      }
    );

    return res.json({
      success: true,
      videoUrl: videoResult.secure_url,
      message: 'Video uploaded successfully'
    });

  } catch (error) {
    console.error('Video upload error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload video'
    });
  }
};

// Add new controller for uploading lecture attachments
export const uploadLectureAttachment = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Attachment file is required'
      });
    }

    // Upload file to cloudinary (resource_type: 'auto' for any file type)
    // Use original file name (without path) for public_id, to preserve extension
    const originalName = req.file.originalname;
    const ext = path.extname(originalName);
    const baseName = path.basename(originalName, ext);
    const publicId = `course-attachments/${baseName}-${Date.now()}${ext}`;
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
      {
        resource_type: 'auto',
        public_id: publicId,
        folder: 'course-attachments',
      }
    );

    return res.json({
      success: true,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileUrl: result.secure_url,
      message: 'Attachment uploaded successfully'
    });
  } catch (error) {
    console.error('Attachment upload error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload attachment'
    });
  }
};

const addQuizToChapter = (chapterId) => {
    const newQuiz = {
        quizId: uniqid(),
        quizTitle: quizData.quizTitle,
        questions: quizData.questions.map(q => ({
            questionId: uniqid(),
            questionText: q.questionText,
            isMultipleChoice: q.isMultipleChoice,
            options: q.options.map(opt => ({
                optionId: uniqid(),
                optionText: opt.optionText,
                isCorrect: opt.isCorrect
            }))
        })),
        timeLimit: parseInt(quizData.timeLimit),
        passingScore: parseInt(quizData.passingScore)
    };

    setChapters(chapters.map(chapter => {
        if (chapter.chapterId === chapterId) {
            return {
                ...chapter,
                quizzes: [...(chapter.quizzes || []), newQuiz]
            };
        }
        return chapter;
    }));

    setShowQuizPopup(false);
    setQuizData({
        quizTitle: '',
        questions: [],
        timeLimit: 30,
        passingScore: 70
    });
};
