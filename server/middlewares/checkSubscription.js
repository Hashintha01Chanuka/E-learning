const StressSubscription = require('../models/stressSubscriptionModel');

exports.requireSubscription = async (req, res, next) => {
  try {
    const userId = req.auth.userId;
    
    const subscription = await StressSubscription.findOne({
      userId,
      status: 'active',
      endDate: { $gt: new Date() }
    });

    // Allow access if subscription is still valid (even if cancelAtPeriodEnd is true)
    if (!subscription) {
      return res.status(403).json({
        success: false,
        message: 'Active subscription required',
        redirect: '/stress-subscription'
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking subscription'
    });
  }
};
