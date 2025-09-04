import express from 'express';
import { requireSignIn } from '../middlewares/authMiddleware.js';
import { 
    createSubscriptionSession, 
    verifySubscription,
    checkSubscription,
    cancelSubscription 
} from '../controllers/stressSubscriptionController.js';

const router = express.Router();

// Subscription routes
router.post('/create-session', requireSignIn, createSubscriptionSession);
router.get('/check', requireSignIn, checkSubscription);
router.post('/verify', requireSignIn, verifySubscription);
router.post('/cancel', requireSignIn, cancelSubscription);

export default router;
