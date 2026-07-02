const express = require('express');
const { body, validationResult } = require('express-validator');
const MenuItem = require('../models/MenuItem');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public: list menu items, grouped by category
router.get('/', async (req, res) => {
  try {
    const items = await MenuItem.find({ available: true }).sort({ category: 1, order: 1, name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Could not load the menu.' });
  }
});

// Admin: list every item, including hidden ones
router.get('/all', requireAdmin, async (req, res) => {
  const items = await MenuItem.find().sort({ category: 1, order: 1, name: 1 });
  res.json(items);
});

const itemValidation = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
  body('category')
    .isIn(['Starters', 'Mains', 'Bowls', 'Sides', 'Drinks', 'Desserts'])
    .withMessage('Choose a valid category.'),
];

router.post('/', requireAdmin, itemValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  try {
    const item = await MenuItem.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: 'Could not add the menu item.' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ error: 'Menu item not found.' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: 'Could not update the menu item.' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Menu item not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Could not delete the menu item.' });
  }
});

module.exports = router;
