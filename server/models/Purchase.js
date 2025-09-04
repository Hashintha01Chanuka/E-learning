import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  userId: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  paymentIntentId: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add index for faster queries
purchaseSchema.index({ userId: 1, status: 1 });

// Add compound index for courseId and status
purchaseSchema.index({ courseId: 1, status: 1 });

export const Purchase = mongoose.model('Purchase', purchaseSchema);