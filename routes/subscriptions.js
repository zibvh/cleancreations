const express = require('express');
const Plan = require('../models/Plan');
const Meal = require('../models/Meal');
const Subscription = require('../models/Subscription');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Subscribe — only logged-in users.
router.post('/', requireAuth, async (req, res) => {
  try {
    const { planId, selectedMeals, deliveryAddress } = req.body;
    const plan = await Plan.findById(planId);
    if (!plan || !plan.active) {
      return res.status(400).json({ error: 'That plan is not available.' });
    }
    if (!Array.isArray(selectedMeals) || selectedMeals.length !== plan.mealsPerWeek) {
      return res
        .status(400)
        .json({ error: `Please select exactly ${plan.mealsPerWeek} meals for this plan.` });
    }

    const resolvedMeals = [];
    for (const line of selectedMeals) {
      const meal = await Meal.findById(line.mealId);
      if (!meal || !meal.subscriptionEligible) {
        return res.status(400).json({ error: 'One of the selected meals is not available for subscription.' });
      }
      resolvedMeals.push({ meal: meal._id, name: meal.name, sizeLabel: line.sizeLabel || meal.sizes[0].label });
    }

    if (!deliveryAddress) {
      return res.status(400).json({ error: 'A delivery address is required for weekly subscriptions.' });
    }

    const subscription = await Subscription.create({
      user: req.user._id,
      plan: plan._id,
      planName: plan.name,
      pricePerWeek: plan.pricePerWeek,
      selectedMeals: resolvedMeals,
      deliveryAddress,
    });

    res.status(201).json(subscription);
  } catch (err) {
    res.status(500).json({ error: 'Could not start your subscription. Please try again.' });
  }
});

// A logged-in user's own subscriptions
router.get('/mine', requireAuth, async (req, res) => {
  const subs = await Subscription.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(subs);
});

router.put('/mine/:id', requireAuth, async (req, res) => {
  const sub = await Subscription.findOne({ _id: req.params.id, user: req.user._id });
  if (!sub) return res.status(404).json({ error: 'Subscription not found.' });
  if (!['active', 'paused', 'cancelled'].includes(req.body.status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  sub.status = req.body.status;
  await sub.save();
  res.json(sub);
});

// Admin: every subscription
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const subs = await Subscription.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(subs);
});

module.exports = router;
