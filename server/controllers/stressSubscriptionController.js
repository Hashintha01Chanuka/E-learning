import Stripe from 'stripe';
import { StressSubscription } from '../models/stressSubscriptionModel.js';
import { config } from '../config.js';

// Initialize Stripe with validated config
config.validate();
const stripe = new Stripe(config.stripeSecretKey);

export const createSubscriptionSession = async (req, res) => {
    try {
        const userId = req.auth.userId;
        
        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [
                {
                    price: config.stripePriceId,
                    quantity: 1
                }
            ],
            success_url: `${config.clientUrl}/verify-stress-subscription?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${config.clientUrl}/stress-subscription`,
            metadata: { userId }
        });

        res.json({ url: session.url });
    } catch (error) {
        console.error('Subscription creation error:', error);
        res.status(500).json({ 
            error: error.message,
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

export const checkSubscription = async (req, res) => {
    try {
        const userId = req.auth.userId;
        // Find the most recent subscription (active or cancel-at-period-end)
        const subscription = await StressSubscription.findOne({
            userId,
            endDate: { $gt: new Date() }
        }).sort({ endDate: -1 });

        // Allow access if subscription is still valid (active or cancelAtPeriodEnd)
        const hasActiveSubscription =
            !!subscription &&
            subscription.status === 'active' &&
            subscription.endDate > new Date();

        res.json({
            hasActiveSubscription,
            cancelAtPeriodEnd: !!(subscription && subscription.cancelAtPeriodEnd),
            endDate: subscription ? subscription.endDate : null,
            status: subscription ? subscription.status : null
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const verifySubscription = async (req, res) => {
    try {
        const { sessionId } = req.body;
        const userId = req.auth.userId;

        console.log('Verifying session:', sessionId);
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        console.log('Session status:', session.payment_status);

        if (session.payment_status === 'paid') {
            // Use string userId directly
            const subscription = await StressSubscription.create({
                userId: userId,  // Clerk user ID as string
                stripeSubscriptionId: session.subscription,
                status: 'active',
                startDate: new Date(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            });

            console.log('Created subscription:', subscription);
            return res.json({
                success: true,
                message: 'Subscription verified successfully'
            });
        }

        throw new Error('Payment not completed');
    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const cancelSubscription = async (req, res) => {
    try {
        const userId = req.auth.userId;
        // Find the active subscription for the user
        const subscription = await StressSubscription.findOne({
            userId,
            status: 'active',
            endDate: { $gt: new Date() }
        });

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'No active subscription found'
            });
        }

        // Cancel on Stripe: set cancel_at_period_end = true
        try {
            const stripe = new Stripe(config.stripeSecretKey);
            await stripe.subscriptions.update(subscription.stripeSubscriptionId, { cancel_at_period_end: true });
        } catch (err) {
            // Ignore Stripe errors for now, just log
            console.error('Stripe cancel error:', err.message);
        }

        // Mark as "cancelled" only after endDate is reached
        // For now, set a flag or keep status as "active" until endDate, but mark cancelAtPeriodEnd
        // Here, we add a field cancelAtPeriodEnd for clarity (optional)
        subscription.cancelAtPeriodEnd = true; // You may want to add this field to the schema
        await subscription.save();

        res.json({
            success: true,
            message: 'Subscription will be cancelled at the end of the current billing period',
            endDate: subscription.endDate
        });
    } catch (error) {
        console.error('Cancel subscription error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to cancel subscription'
        });
    }
};
