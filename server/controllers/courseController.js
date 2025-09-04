import mongoose from "mongoose";
import Course from "../models/Course.js";

//Get All Courses
export const getAllCourse = async(req, res) => {
    try {
        const { mainCategory, subCategory } = req.query;
        let query = { isPublished: true };
        
        // Add category filters if provided
        if (mainCategory) {
            query.mainCategory = mainCategory;
        }
        if (subCategory) {
            query.subCategory = subCategory;
        }

        const courses = await Course.find(query)
            .select(['-courseContent','-enrolledStudents'])
            .populate({path:'educator'});

        res.json({success: true, courses})
    } catch (error) {
        res.status(500).json({success: false, message: error.message})
    }
}

//Get Course by Id
export const getCourseId = async (req, res) => {
    try {
        const { id } = req.params;
        let objectId;
        
        try {
            objectId = new mongoose.Types.ObjectId(id);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: 'Invalid course ID format'
            });
        }

        const courseData = await Course.findById(objectId)
            .populate('educator', ['name', 'imageUrl'])
            .lean()
            .exec();
        
        if (!courseData) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        res.json({ success: true, courseData });
    } catch (error) {
        console.error('Course fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching course details'
        });
    }
};

// Add new function to get all categories
export const getCategories = async(req, res) => {
    try {
        const categories = await Course.aggregate([
            {
                $group: {
                    _id: '$mainCategory',
                    subCategories: { $addToSet: '$subCategory' }
                }
            }
        ]);
        
        res.json({
            success: true, 
            categories: categories.map(cat => ({
                mainCategory: cat._id,
                subCategories: cat.subCategories
            }))
        });
    } catch (error) {
        res.status(500).json({success: false, message: error.message})
    }
};

// Get popular courses (sorted by enrolled students)
export const getPopularCourses = async (req, res) => {
    try {
        // Only published courses
        const courses = await Course.find({ isPublished: true })
            .populate({ path: 'educator', select: 'name imageUrl' })
            .lean();

        // Sort by enrolledStudents count descending
        const sorted = courses
            .map(course => ({
                ...course,
                enrolledCount: Array.isArray(course.enrolledStudents) ? course.enrolledStudents.length : 0
            }))
            .sort((a, b) => b.enrolledCount - a.enrolledCount)
            .slice(0, 4);

        res.json({ success: true, courses: sorted });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Admin: Get all pending courses
export const getPendingCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: "pending" }).populate(
      "educator",
      ["name", "email", "imageUrl"]
    );
    res.json({ success: true, courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getApprovedCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: "approved" }).populate(
      "educator",
      ["name", "email", "imageUrl"]
    );
    res.json({ success: true, courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Approve or reject a course
export const updateCourseStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { action } = req.body; // action: 'approve' or 'reject'

    const course = await Course.findById(courseId);
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }

    if (action === "approve") {
      course.status = "approved";
      course.isPublished = true;
    } else if (action === "reject") {
      course.status = "rejected";
      course.isPublished = false;
    } else {
      return res
        .status(400)
        .json({ success: false, message: "Invalid action" });
    }

    await course.save();
    res.json({ success: true, message: `Course ${action}d successfully` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


