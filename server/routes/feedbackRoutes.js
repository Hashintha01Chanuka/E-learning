import express from 'express';
import { requireAuth } from '../middlewares/requireAuth.js';
import { addFeedback, getAllFeedbacks, getFeedbackStats } from '../controllers/feedbackController.js';

const router = express.Router();

router.get('/all', getAllFeedbacks);
router.post('/add', requireAuth, addFeedback);
router.get('/stats', getFeedbackStats);

export default router;
