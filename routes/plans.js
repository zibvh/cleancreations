const express = require('express');
const Plan = require('../models/Plan');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  const plans = await Plan.find({ active: true }).sort({ mealsPerWeek: 1 });
  res.json(plans);
});

router.get('/all', requireAuth, requireAdmin, async (req, res) => {
  const plans = await Plan.find().sort({ mealsPerWeek: 1 });
  res.json(plans);
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const plan = await Plan.create(req.body);
    res.status(201).json(plan);
  } catch (err) {
    res.status(400).json({ error: 'Could not create plan.' });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const plan = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!plan) return res.status(404).json({ error: 'Plan not found.' });
  res.json(plan);
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  await Plan.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
