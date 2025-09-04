import Feedback from '../models/Feedback.js';
import { clerkClient } from '@clerk/clerk-sdk-node';

export const getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ status: 'approved' })
      .sort({ createdAt: -1 })
      .limit(10);
      
    res.json({ success: true, feedbacks });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

export const addFeedback = async (req, res) => {
  try {
    const userId = req.auth.userId;
    const user = await clerkClient.users.getUser(userId);

    const feedbackData = {
      ...req.body,
      userId,
      name: user.firstName + ' ' + user.lastName,
      image: user.imageUrl,
      status: 'pending' 
    };

    const feedback = await Feedback.create(feedbackData);

    res.status(201).json({
      success: true,
      message: 'Feedback submitted and is pending admin approval.',
      feedback
    });

  } catch (error) {
    console.error('Error adding feedback:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


export const getFeedbackStats = async (req, res) => {
  try {
    const feedbacks = await Feedback.find();
    
    const stats = {
      totalRatings: feedbacks.length,
      averageRating: 0,
      ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    };

    feedbacks.forEach(feedback => {
      const ratingNum = Math.floor(feedback.rating);
      stats.ratingDistribution[ratingNum] = (stats.ratingDistribution[ratingNum] || 0) + 1;
      stats.averageRating += feedback.rating;
    });

    if (stats.totalRatings > 0) {
      stats.averageRating = stats.averageRating / stats.totalRatings;
    }

    res.json({ 
      success: true, 
      stats 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

export const getPendingReviews = async (req, res) => {
  try {
    const feedback = await Feedback.find({ status: 'pending' }).sort({ createdAt: -1 });
    res.json({ success: true, feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Approve or reject a review
export const updateReviewStatus = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { action } = req.body; // action: 'approve' or 'reject'

    const feedback = await Feedback.findById(reviewId);
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (action === 'approve') {
      feedback.status = 'approved';
    } else if (action === 'reject') {
      feedback.status = 'rejected';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "approve" or "reject".'
      });
    }

    await feedback.save();
    res.json({
      success: true,
      message: `Review ${action}d successfully`
    });

  } catch (error) {
    console.error('Error updating review status:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};