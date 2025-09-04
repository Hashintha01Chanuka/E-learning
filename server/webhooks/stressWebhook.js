const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const StressSubscription = require('../models/stressSubscriptionModel');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET_STRESS;

router.post('/stress-webhook', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];

  try {
    const event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        const subscription = event.data.object;
        await StressSubscription.findOneAndUpdate(
          { stripeSubscriptionId: subscription.id },
          {
            status: subscription.status === 'active' ? 'active' : 'cancelled',
            endDate: new Date(subscription.current_period_end * 1000),
            cancelAtPeriodEnd: !!subscription.cancel_at_period_end
          }
        );
        break;

      case 'customer.subscription.deleted':
        await StressSubscription.findOneAndUpdate(
          { stripeSubscriptionId: event.data.object.id },
          { status: 'cancelled', cancelAtPeriodEnd: false }
        );
        break;
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
});

module.exports = router;
