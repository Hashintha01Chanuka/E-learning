import express from "express";
import {
  getPendingCourses,
  updateCourseStatus,
  getApprovedCourses,
} from "../controllers/courseController.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { adminAuth } from "../middlewares/adminAuth.js";
import { getPendingReviews, updateReviewStatus } from "../controllers/feedbackController.js"

import { adminDashboardData, getAllEnrolledStudentsData } from "../controllers/adminController.js";

// Optionally, add an isAdmin middleware for real admin protection

const router = express.Router();


// Get all pending courses
router.get("/pending-courses", adminAuth, getPendingCourses);
router.get("/courses", adminAuth, getApprovedCourses);
router.get('/dashboard',adminAuth, adminDashboardData);
router.get('/enrolled-students',adminAuth, getAllEnrolledStudentsData);
// Approve or reject a course
router.post("/course-status/:courseId", adminAuth, updateCourseStatus);

router.get("/pending-reviews", adminAuth, getPendingReviews);
router.post('/review-status/:reviewId', adminAuth, updateReviewStatus);

export default router;
