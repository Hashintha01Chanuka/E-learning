import User from "../models/User.js";
import { Purchase } from "../models/Purchase.js";
import Stripe from "stripe";
import Course from "../models/Course.js";
import CourseProgress from "../models/CourseProgress.js"; // Fix import statement
import { clerkClient } from "@clerk/clerk-sdk-node";
import mongoose from "mongoose";
import QuizResult from "../models/QuizResult.js";
import jwt from "jsonwebtoken";

//Get User Data
export const getUserData = async (req, res) => {
  try {
    const userId = req.auth.userId;
    if (!userId) {
      return res
        .status(401)
        .json({
          success: false,
          message: "Unauthorized - No user ID provided",
        });
    }

    const user = await User.findById(userId);
    if (!user) {
      // Create a new user if not found
      const clerkUser = await clerkClient.users.getUser(userId);
      const firstName = clerkUser.firstName || "";
      const lastName = clerkUser.lastName || "";

      const newUser = await User.create({
        _id: userId,
        email: clerkUser.emailAddresses[0].emailAddress,
        name:
          `${firstName} ${lastName}`.trim() ||
          clerkUser.username ||
          "Anonymous",
        imageUrl: clerkUser.imageUrl || "",
        enrolledCourses: [],
      });
      return res.json({ success: true, user: newUser });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error("Get user data error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

//Users Enrolled Courses with Lecture Links
export const userEnrolledCourses = async (req, res) => {
  try {
    const userId = req.auth.userId;
    const userData = await User.findById(userId).populate("enrolledCourses");

    res.json({ success: true, enrolledCourses: userData.enrolledCourses });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

//Purchase Course
export const purchaseCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.auth.userId;

    if (!courseId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Course ID and User ID are required",
      });
    }

    const [userData, courseData] = await Promise.all([
      User.findById(userId),
      Course.findById(courseId),
    ]);

    if (!userData || !courseData) {
      return res.status(404).json({
        success: false,
        message: "User or Course not found",
      });
    }

    // Check if already enrolled
    if (userData.enrolledCourses.includes(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Already enrolled in this course",
      });
    }

    // Calculate final amount
    const amount = Number(
      (
        courseData.coursePrice -
        (courseData.discount * courseData.coursePrice) / 100
      ).toFixed(2)
    );

    // Create purchase record
    const purchase = await Purchase.create({
      courseId: courseData._id,
      userId,
      amount,
      status: "pending",
    });

    // Initialize Stripe
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      success_url: `${process.env.CLIENT_URL}/verify-payment?session_id={CHECKOUT_SESSION_ID}&course_id=${courseId}`,
      cancel_url: `${process.env.CLIENT_URL}/course/${courseId}`,
      customer_email: userData.email,
      client_reference_id: userId,
      metadata: {
        courseId: courseId.toString(),
        userId: userId.toString(),
      },
      line_items: [
        {
          price_data: {
            currency: "lkr",
            unit_amount: Math.round(amount * 100),
            product_data: {
              name: courseData.courseTitle,
              description: courseData.courseDescription.substring(0, 100),
            },
          },
          quantity: 1,
        },
      ],
    });

    return res.json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (error) {
    console.error("Purchase error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { sessionId, courseId } = req.query;
    const userId = req.auth.userId;

    if (!sessionId || !courseId) {
      return res.status(400).json({
        success: false,
        message: "Session ID and Course ID are required",
      });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment not completed",
      });
    }

    // Find and update course and user in parallel
    const [user, course] = await Promise.all([
      User.findById(userId),
      Course.findById(courseId),
    ]);

    if (!user || !course) {
      return res.status(404).json({
        success: false,
        message: "User or course not found",
      });
    }

    // Create purchase record
    await Purchase.create({
      userId: userId,
      courseId: courseId,
      amount: session.amount_total / 100,
      status: "completed",
      paymentIntentId: session.payment_intent,
    });

    // Update user's enrolled courses if not already enrolled
    if (!user.enrolledCourses.includes(courseId)) {
      user.enrolledCourses.push(courseId);
      await user.save();
    }

    // Update course's enrolled students if not already enrolled
    if (!course.enrolledStudents.includes(userId)) {
      course.enrolledStudents.push(userId);
      await course.save();
    }

    // Create initial course progress
    await CourseProgress.create({
      userId,
      courseId,
      lectureCompleted: [],
      isCompleted: false,
    });

    res.json({
      success: true,
      message: "Payment verified and enrollment completed",
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to verify payment",
    });
  }
};

// Add new function to verify and complete enrollment
export const verifyAndEnroll = async (req, res) => {
  try {
    const { sessionId, courseId } = req.query;
    const userId = req.auth.userId;

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    // Verify payment status
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      throw new Error("Payment not completed");
    }

    // Get user and course
    const [user, course] = await Promise.all([
      User.findById(userId),
      Course.findById(courseId),
    ]);

    if (!user || !course) {
      throw new Error("User or course not found");
    }

    // Create purchase record
    await Purchase.create({
      courseId: course._id,
      userId: user._id,
      amount: session.amount_total / 100,
      status: "completed",
    });

    // Update user's enrolled courses
    if (!user.enrolledCourses.includes(course._id)) {
      user.enrolledCourses.push(course._id);
      await user.save();
    }

    // Update course's enrolled students
    if (!course.enrolledStudents.includes(user._id)) {
      course.enrolledStudents.push(user._id);
      await course.save();
    }

    res.json({
      success: true,
      message: "Successfully enrolled in course",
    });
  } catch (error) {
    console.error("Enrollment error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//Update User Course Progress
export const updateUsercourseProgress = async (req, res) => {
    try {
        const userId = req.auth.userId
        const { courseId, lectureId } = req.body
        let progressData = await CourseProgress.findOne({ userId, courseId })

        if (progressData) {
            if (progressData.lectureCompleted.includes(lectureId)) {
                return res.json({ success: true, message: 'Lecture Already Completed' })
            }

            progressData.lectureCompleted.push(lectureId)
            // Set completedAt to now for each lecture completion
            progressData.completedAt = new Date();
            await progressData.save()
        } else {
            // Set completedAt to now for first lecture completion
            await CourseProgress.create({
                userId,
                courseId,
                lectureCompleted: [lectureId],
                completedAt: new Date()
            })
        }

        // --- Add activity record for lecture completion ---
        // Save to Course model's studentActivities array
        await Course.findByIdAndUpdate(
            courseId,
            {
                $push: {
                    studentActivities: {
                        userId,
                        type: 'lecture_completed',
                        lectureId,
                        date: new Date()
                    }
                }
            }
        );
        // --------------------------------------------------

        res.json({ success: true, message: 'Progress Updated' })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

//get User Course Progress
export const getUserCourseProgress = async (req, res) => {
  try {
    const userId = req.auth.userId;
    const { courseId } = req.body;
    const progressData = await CourseProgress.findOne({ userId, courseId });

    // If no topics exist yet, initialize with default topics based on chapters
    if (!progressData?.topics || progressData.topics.length === 0) {
      const course = await Course.findById(courseId);
      const defaultTopics = course.courseContent.map((chapter) => ({
        name: chapter.chapterTitle,
        score: 0,
      }));

      if (progressData) {
        progressData.topics = defaultTopics;
        await progressData.save();
      }
    }

    res.json({ success: true, progressData });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Add new function to update topic scores based on quiz results
const updateTopicScores = async (userId, courseId, chapterId, quizScore) => {
  try {
    const progress = await CourseProgress.findOne({ userId, courseId });
    if (!progress) return;

    const course = await Course.findById(courseId);
    const chapter = course.courseContent.find((c) => c.chapterId === chapterId);

    if (chapter) {
      const topicIndex = progress.topics.findIndex(
        (t) => t.name === chapter.chapterTitle
      );
      if (topicIndex >= 0) {
        progress.topics[topicIndex].score = quizScore;
        progress.topics[topicIndex].lastUpdated = new Date();
        await progress.save();
      }
    }
  } catch (error) {
    console.error("Error updating topic scores:", error);
  }
};

// Add quiz submission controller
export const submitQuiz = async (req, res) => {
  try {
    const { courseId, chapterId, quizId, answers, timeTaken } = req.body;
    const userId = req.auth.userId;

    const course = await Course.findById(courseId);
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }

    const chapter = course.courseContent.find((c) => c.chapterId === chapterId);
    if (!chapter) {
      return res
        .status(404)
        .json({ success: false, message: "Chapter not found" });
    }

    const quiz = chapter.quizzes?.find((q) => q.quizId === quizId);
    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    // Calculate score
    let score = 0;
    const gradedAnswers = answers.map((answer) => {
      const question = quiz.questions.find(
        (q) => q.questionId === answer.questionId
      );
      const isCorrect =
        question.options.find((opt) => opt.optionId === answer.selectedOptionId)
          ?.isCorrect || false;

      if (isCorrect) score++;
      return { ...answer, isCorrect };
    });

    const scorePercentage = Math.round((score / quiz.questions.length) * 100);
    const passed = scorePercentage >= quiz.passingScore;

    // Update or create quiz result
    await QuizResult.findOneAndUpdate(
      {
        userId,
        courseId,
        chapterId,
        quizId,
      },
      {
        score: scorePercentage,
        answers: gradedAnswers,
        timeTaken,
        passed,
      },
      { upsert: true, new: true }
    );

    // Update course progress
    await CourseProgress.findOneAndUpdate(
      { userId, courseId },
      {
        $pull: {
          completedQuizzes: {
            chapterId,
            quizId,
          },
        },
      }
    );

    await CourseProgress.findOneAndUpdate(
      { userId, courseId },
      {
        $push: {
          completedQuizzes: {
            chapterId,
            quizId,
            score: scorePercentage,
            passed,
            completedAt: new Date(),
          },
        },
      },
      { upsert: true }
    );

    // Update topic scores
    await updateTopicScores(userId, courseId, chapterId, scorePercentage);

    res.json({
      success: true,
      result: {
        score: scorePercentage,
        passed,
        correctAnswers: score,
        totalQuestions: quiz.questions.length,
      },
    });
  } catch (error) {
    console.error("Quiz submission error:", error);
    res.status(500).json({
      success: false,
      message: "Server error processing quiz submission",
      error: error.message,
    });
  }
};

//Add User Rating to course

export const addUserRatings = async (req, res) => {
  const userId = req.auth.userId;
  const { courseId, rating } = req.body;

  if (!courseId || !userId || !rating || rating < 1 || rating > 5) {
    return res.json({ success: false, message: "Invalid Details" });
  }
  try {
    const course = await Course.findById(courseId);

    if (!course) {
      return res.json({ success: false, message: "Course not found" });
    }
    const user = await User.findById(userId);

    if (!user || !user.enrolledCourses.includes(courseId)) {
      return res.json({
        success: false,
        message: "User has not purchased this course",
      });
    }

    const exitingRatingIndex = course.courseRatings.findIndex(
      (r) => r.userId === userId
    );

    if (exitingRatingIndex > -1) {
      course.courseRatings[exitingRatingIndex].rating = rating;
    } else {
      course.courseRatings.push({ userId, rating });
    }
    await course.save();

    return res.json({ success: true, message: "Rating Added" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Complete Course
export const completeCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.auth.userId;

    const progress = await CourseProgress.findOneAndUpdate(
      { userId, courseId },
      {
        $set: {
          isCompleted: true,
          completedAt: new Date(),
        },
      },
      { new: true }
    );

    res.json({
      success: true,
      message: "Course marked as completed",
      progress,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const calculateStreak = (progress) => {
  if (!progress || !progress.lectureCompleted) return 0;

  const dates = [
    ...(progress.lectureCompleted.map((id) =>
      new Date(progress.completedAt).toDateString()
    ) || []),
    ...(progress.completedQuizzes?.map((q) =>
      new Date(q.completedAt).toDateString()
    ) || []),
  ].sort();

  if (dates.length === 0) return 0;

  let currentStreak = 1;
  let maxStreak = 1;

  for (let i = 1; i < dates.length; i++) {
    const diff =
      Math.abs(new Date(dates[i]) - new Date(dates[i - 1])) /
      (1000 * 60 * 60 * 24);
    if (diff === 1) {
      currentStreak++;
      maxStreak = Math.max(maxStreak, currentStreak);
    } else if (diff > 1) {
      currentStreak = 1;
    }
  }

  return maxStreak;
};

const calculateWeeklyProgress = (progress, totalLectures) => {
  if (!progress || !progress.lectureCompleted || totalLectures === 0) {
    return [];
  }

  const startDate = new Date(progress.createdAt);
  const weeks = Math.ceil((new Date() - startDate) / (7 * 24 * 60 * 60 * 1000));

  return [...Array(weeks)].map((_, i) => {
    const weekStart = new Date(startDate);
    weekStart.setDate(weekStart.getDate() + i * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const weeklyLectures = progress.lectureCompleted.filter((id) => {
      const date = new Date(progress.completedAt);
      return date >= weekStart && date < weekEnd;
    }).length;

    return {
      week: `Week ${i + 1}`,
      completionPercentage: Math.round((weeklyLectures / totalLectures) * 100),
    };
  });
};

export const getStudentAnalytics = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.auth.userId;

    const [progress, course] = await Promise.all([
      CourseProgress.findOne({ userId, courseId }),
      Course.findById(courseId),
    ]);

    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found" });
    }

    // Calculate total lectures and completed lectures
    const totalLectures = course.courseContent.reduce(
      (sum, chapter) => sum + chapter.chapterContent.length,
      0
    );
    const completedLectures = progress?.lectureCompleted?.length || 0;

    // Get quiz data from CourseProgress
    const quizzes = progress?.completedQuizzes?.map(quiz => {
      const chapter = course.courseContent.find(c => c.chapterId === quiz.chapterId);
      const quizData = chapter?.quizzes?.find(q => q.quizId === quiz.quizId);
      
      return {
        title: quizData?.quizTitle || 'Quiz',
        score: quiz.score,
        passed: quiz.passed,
        date: quiz.completedAt,
        chapterTitle: chapter?.chapterTitle || ''
      };
    }) || [];

    // Build a map of lectureId to completion date (using completedAt as fallback)
    let lectureCompletionDates = {};
    if (progress?.lectureCompleted && Array.isArray(progress.lectureCompleted)) {
      // If you want to store per-lecture completion dates in the future, use a new field
      // For now, fallback to progress.completedAt for all
      progress.lectureCompleted.forEach(id => {
        lectureCompletionDates[id] = progress.completedAt || new Date();
      });
    }

    // Format activities with more detail
    const activities = [
      ...(progress?.lectureCompleted?.map(id => ({
        type: 'lecture',
        timestamp: lectureCompletionDates[id], // Use per-lecture date if available, else fallback
        description: 'Completed a lecture',
        icon: 'play'
      })) || []),
      ...(progress?.completedQuizzes?.map(quiz => ({
        type: 'quiz',
        timestamp: quiz.completedAt,
        description: `Completed quiz with ${quiz.score}%`,
        score: quiz.score,
        passed: quiz.passed,
        icon: 'quiz'
      })) || [])
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      data: {
        overallProgress: Math.round((completedLectures / totalLectures) * 100),
        averageQuizScore: quizzes.length 
          ? Math.round(quizzes.reduce((sum, q) => sum + q.score, 0) / quizzes.length) 
          : 0,
        learningStreak: calculateStreak(progress),
        quizzes,
        weeklyProgress: calculateWeeklyProgress(progress, totalLectures),
        topics: progress?.topics || [],
        activities,
        activitySummary: {
          totalLectures: progress?.lectureCompleted?.length || 0,
          completedQuizzes: progress?.completedQuizzes?.length || 0,
          averageQuizScore: progress?.completedQuizzes?.reduce((acc, q) => acc + q.score, 0) / 
                          (progress?.completedQuizzes?.length || 1),
          lastActivity: activities[0]?.timestamp || null
        }
      }
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to fetch analytics' 
    });
  }
};

// Add new controller for payment history
export const getUserPaymentHistory = async (req, res) => {
  try {
    const userId = req.auth.userId;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const payments = await Purchase.find({
      userId,
      status: "completed",
    })
      .populate({
        path: "courseId",
        select: "courseTitle courseThumbnail coursePrice discount",
      })
      .sort({ createdAt: -1 });

    // Handle potential null courseId references
    const formattedPayments = payments
      .filter((payment) => payment.courseId) // Filter out payments with null courseId
      .map((payment) => ({
        _id: payment._id,
        courseTitle: payment.courseId.courseTitle,
        courseThumbnail: payment.courseId.courseThumbnail,
        originalPrice: payment.courseId.coursePrice,
        discount: payment.courseId.discount || 0,
        amountPaid: payment.amount,
        paymentDate: payment.createdAt,
        status: payment.status,
        paymentId: payment.paymentIntentId || "",
      }));

    // Calculate statistics
    const totalSpent = formattedPayments.reduce(
      (sum, p) => sum + p.amountPaid,
      0
    );

    res.json({
      success: true,
      payments: formattedPayments,
      stats: {
        totalSpent,
        totalCourses: formattedPayments.length,
        averageSpend: formattedPayments.length
          ? totalSpent / formattedPayments.length
          : 0,
      },
    });
  } catch (error) {
    console.error("Payment history error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch payment history",
      error: error.message,
    });
  }
};

export const verifyEnrollment = async (req, res) => {
  try {
    const { sessionId, courseId } = req.body;
    const userId = req.auth.userId;

    if (!sessionId || !courseId) {
      return res.status(400).json({
        success: false,
        message: "Session ID and Course ID are required",
      });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment not completed",
      });
    }

    // Process enrollment in parallel
    const [user, course, existingPurchase] = await Promise.all([
      User.findById(userId),
      Course.findById(courseId),
      Purchase.findOne({
        userId,
        courseId,
        status: "completed",
      }),
    ]);

    if (!user || !course) {
      throw new Error("User or course not found");
    }

    // Check if already purchased to prevent duplicates
    if (!existingPurchase) {
      await Purchase.create({
        userId,
        courseId,
        amount: session.amount_total / 100,
        status: "completed",
        paymentIntentId: session.payment_intent,
      });
    }

    // Update enrollments if not already enrolled
    await Promise.all([
      // Update user enrollments
      User.findByIdAndUpdate(userId, {
        $addToSet: { enrolledCourses: courseId },
      }),
      // Update course enrollments
      Course.findByIdAndUpdate(courseId, {
        $addToSet: { enrolledStudents: userId },
      }),
      // Create course progress
      CourseProgress.findOneAndUpdate(
        { userId, courseId },
        {
          $setOnInsert: {
            lectureCompleted: [],
            isCompleted: false,
          },
        },
        { upsert: true }
      ),
    ]);

    res.json({
      success: true,
      message: "Course enrollment completed successfully",
    });
  } catch (error) {
    console.error("Enrollment verification error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to verify enrollment",
    });
  }
};

// Dashboard Overview for Student
export const getStudentDashboardOverview = async (req, res) => {
  try {
    const userId = req.auth.userId;

    // Get all enrolled courses for the user
    const enrolledCourses = await Course.find({ enrolledStudents: userId });

    // Calculate stats
    let completed = 0,
      inProgress = 0,
      totalStudyMinutes = 0,
      totalQuizzes = 0,
      quizzesPassed = 0;
    let activeDaysSet = new Set();

    // Fetch progress for each course
    for (const course of enrolledCourses) {
      // Get course progress for this user
      const progress = await CourseProgress.findOne({
        userId,
        courseId: course._id,
      });
      const totalLectures = course.courseContent.reduce(
        (acc, chapter) => acc + (chapter.chapterContent?.length || 0),
        0
      );
      const lectureCompleted = progress?.lectureCompleted?.length || 0;
      const percent =
        totalLectures > 0 ? (lectureCompleted / totalLectures) * 100 : 0;

      if (percent === 100) completed++;
      else if (percent > 0) inProgress++;

      // Study time
      course.courseContent.forEach((chapter) =>
        chapter.chapterContent.forEach((lecture) => {
          totalStudyMinutes += Number(lecture.lectureDuration || 0);
        })
      );

      // Quizzes
            const completedQuizzes = progress?.completedQuizzes || [];
            totalQuizzes += completedQuizzes.length;
            quizzesPassed += completedQuizzes.filter(q => q.passed).length;

            // --- Fix: Track all days with activity (lecture or quiz completion) ---
            if (progress) {
                // For each quiz completion, use quiz.completedAt
                if (progress.completedQuizzes && progress.completedQuizzes.length > 0) {
                    progress.completedQuizzes.forEach(q => {
                        if (q.completedAt) {
                            activeDaysSet.add(new Date(q.completedAt).toDateString());
                        }
                    });
                }
                // For each lecture completion, use progress.completedAt or progress.updatedAt or progress.createdAt
                // But only if there are lectures completed
                if (progress.lectureCompleted && progress.lectureCompleted.length > 0) {
                    // If you want to count each lecture as a separate day, you need to store per-lecture completion dates.
                    // If not, at least count the progress.completedAt (last lecture completed date)
                    if (progress.completedAt) {
                        activeDaysSet.add(new Date(progress.completedAt).toDateString());
                    } else if (progress.updatedAt) {
                        activeDaysSet.add(new Date(progress.updatedAt).toDateString());
                    } else if (progress.createdAt) {
                        activeDaysSet.add(new Date(progress.createdAt).toDateString());
                    }
                }
            }
        }

        // Last login (from user model)
        const user = await User.findOne({ _id: userId });
        const lastLogin = user?.lastLogin || null;

        res.json({
            success: true,
            overview: {
                totalCourses: enrolledCourses.length,
                completed,
                inProgress,
                totalStudyHours: Math.round(totalStudyMinutes / 60),
                totalQuizzes,
                quizzesPassed,
                lastLogin,
                activeDays: activeDaysSet.size > 0 ? activeDaysSet.size : 0 // <-- This will now be >0 if there is any activity
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
// Admin Login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

  
    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign({ email, role: "admin" }, process.env.JWT_SECRET, {
        expiresIn: "1h",
      });
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Invalid credentials" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { adminLogin };
