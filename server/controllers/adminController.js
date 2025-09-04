import Course from "../models/Course.js";
import { Purchase } from "../models/Purchase.js";
import User from "../models/User.js";

export const adminDashboardData = async (req, res) => {
  try {
    const courses = await Course.find({});
    const totalCourses = courses.length;

    const courseIds = courses.map((course) => course._id);

    // Get all completed purchases
    const purchases = await Purchase.find({
      courseId: { $in: courseIds },
      status: "completed",
    });

    const totalEarnings = purchases.reduce(
      (sum, purchase) => sum + purchase.amount,
      0
    );

    const enrolledStudentsData = [];

    for (const course of courses) {
      const students = await User.find(
        { _id: { $in: course.enrolledStudents } },
        "name imageUrl"
      );

      students.forEach((student) => {
        enrolledStudentsData.push({
          courseTitle: course.courseTitle,
          educator: course.educator, // Optionally include educator ID or populate educator name
          student,
        });
      });
    }

    return res.json({
      success: true,
      dashboardData: {
        totalCourses,
        totalEarnings,
        enrolledStudentsData,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load admin dashboard data",
      error: error.message,
    });
  }
};

export const getAllEnrolledStudentsData = async (req, res) => {
  try {
    const purchases = await Purchase.find({ status: "completed" })
      .populate("userId", "name imageUrl")
      .populate("courseId", "courseTitle");

    const enrolledStudents = purchases.map((purchase) => ({
      student: purchase.userId,
      courseTitle: purchase.courseId?.courseTitle || "Course Deleted",
      purchaseDate: purchase.createdAt,
    }));

    return res.json({ success: true, enrolledStudents });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch enrolled students data",
      error: error.message,
    });
  }
};
