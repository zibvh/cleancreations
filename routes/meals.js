const express = require('express');
const slugify = require('slugify');
const { body, validationResult } = require('express-validator');
const Meal = require('../models/Meal');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public: browse meals, optionally filtered by menuType ('online' | 'in-store') and category
router.get('/', async (req, res) => {
  try {
    const filter = { available: true };
    if (req.query.menuType && req.query.menuType !== 'all') {
      filter.menuType = { $in: [req.query.menuType, 'both'] };
    }
    if (req.query.category) filter.category = req.query.category;
    const meals = await Meal.find(filter).sort({ category: 1, name: 1 });
    res.json(meals);
  } catch (err) {
    res.status(500).json({ error: 'Could not load the menu.' });
  }
});

// Admin: list every meal, including hidden ones
router.get('/all', requireAuth, requireAdmin, async (req, res) => {
  const meals = await Meal.find().sort({ category: 1, name: 1 });
  res.json(meals);
});

// Public: single meal detail by slug
router.get('/:slug', async (req, res) => {
  try {
    const meal = await Meal.findOne({ slug: req.params.slug });
    if (!meal) return res.status(404).json({ error: 'Meal not found.' });
    res.json(meal);
  } catch (err) {
    res.status(500).json({ error: 'Could not load this meal.' });
  }
});

const mealValidation = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('category')
    .isIn(['Breakfast', 'Bowls', 'Mains', 'Sides', 'Drinks', 'Desserts', 'Snacks'])
    .withMessage('Choose a valid category.'),
  body('sizes').isArray({ min: 1 }).withMessage('At least one size is required.'),
];

router.post('/', requireAuth, requireAdmin, mealValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  try {
    const baseSlug = slugify(req.body.name, { lower: true, strict: true });
    let slug = baseSlug;
    let count = 1;
    while (await Meal.findOne({ slug })) {
      slug = `${baseSlug}-${count++}`;
    }
    const meal = await Meal.create({ ...req.body, slug });
    res.status(201).json(meal);
  } catch (err) {
    res.status(400).json({ error: 'Could not add the meal.' });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const meal = await Meal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!meal) return res.status(404).json({ error: 'Meal not found.' });
    res.json(meal);
  } catch (err) {
    res.status(400).json({ error: 'Could not update the meal.' });
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const meal = await Meal.findByIdAndDelete(req.params.id);
  if (!meal) return res.status(404).json({ error: 'Meal not found.' });
  res.json({ success: true });
});

module.exports = router;
