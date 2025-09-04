import express from 'express';
import { 
    getUserData, 
    userEnrolledCourses,
    purchaseCourse,
    updateUsercourseProgress,
    getUserCourseProgress,
    addUserRatings,
    completeCourse,
    submitQuiz, // Add this import
    getStudentAnalytics, // Add this import
    getUserPaymentHistory, // Add this import
    verifyPayment, // Add this import
    verifyEnrollment, // Add this import
    getStudentDashboardOverview // Add this import
} from '../controllers/userController.js';
import { verifyEducator } from '../middlewares/authMiddleware.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import Course from '../models/Course.js';
import QuizResult from '../models/QuizResult.js';
import CourseProgress from '../models/CourseProgress.js'; // Import CourseProgress model
import { adminLogin } from '../controllers/userController.js';

const router = express.Router();

router.get('/data', getUserData);
router.get('/enrolled-courses', userEnrolledCourses);
router.post('/purchase', purchaseCourse);
router.post('/update-course-progress', updateUsercourseProgress);
router.post('/get-course-progress', getUserCourseProgress);
router.post('/add-rating', addUserRatings);
router.post('/complete-course', requireAuth, completeCourse); // Add this route
router.post('/admin',adminLogin);

// Update quiz route to use controller
router.post('/submit-quiz', requireAuth, submitQuiz);

router.get('/analytics/:courseId', requireAuth, getStudentAnalytics); // Add analytics route

// Add new route for payment history
router.get('/payment-history', requireAuth, getUserPaymentHistory);

// router.get('/purchase-history', requireAuth, getUserPaymentHistory); // Duplicate route removed

router.post('/update-quiz-progress', requireAuth, async (req, res) => {
    try {
        const { courseId, chapterId, quizId, score, passed } = req.body;
        const userId = req.auth.userId;

        const progress = await CourseProgress.findOneAndUpdate(
            { userId, courseId },
            {
                $push: {
                    completedQuizzes: {
                        chapterId,
                        quizId,
                        score,
                        passed
                    }
                }
            },
            { new: true, upsert: true }
        );

        res.json({
            success: true,
            message: 'Quiz progress updated',
            progress
        });
    } catch (error) {
        console.error('Quiz progress update error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update quiz progress'
        });
    }
});

router.post('/update-topic-progress', requireAuth, async (req, res) => {
    try {
        const { courseId, topicName, score } = req.body;
        const userId = req.auth.userId;

        const progress = await CourseProgress.findOneAndUpdate(
            { userId, courseId },
            {
                $push: {
                    topics: {
                        name: topicName,
                        score: score,
                        lastUpdated: new Date()
                    }
                }
            },
            { new: true, upsert: true }
        );

        res.json({
            success: true,
            message: 'Topic progress updated',
            progress
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update this route to controller
router.get('/verify-payment', requireAuth, verifyPayment);

// Add new route for post payment enrollment
router.post('/verify-enrollment', requireAuth, verifyEnrollment);

// Add new route for student dashboard overview
router.get('/dashboard-overview', requireAuth, getStudentDashboardOverview);

export default router;
