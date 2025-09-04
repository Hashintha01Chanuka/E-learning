import express from 'express';
import { addQuiz, submitQuiz, getQuizResults } from '../controllers/quizController.js';
import { requireAuth } from '../middlewares/requireAuth.js';
import { verifyEducator } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Educator routes
router.post('/:courseId/:chapterId', requireAuth, verifyEducator, addQuiz);

// Student routes
router.post('/:courseId/:chapterId/:quizId/submit', requireAuth, submitQuiz);
router.get('/:courseId/results', requireAuth, getQuizResults);

export default router;
