import mongoose from 'mongoose';

const stressSubscriptionSchema = new mongoose.Schema({
    userId: {
        type: String,  // Clerk user IDs
        required: true
    },
    stripeSubscriptionId: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'cancelled', 'expired'],
        default: 'active'
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    cancelAtPeriodEnd: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

export const StressSubscription = mongoose.model('StressSubscription', stressSubscriptionSchema);
