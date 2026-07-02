const express = require('express');
const { body, validationResult } = require('express-validator');
const Meal = require('../models/Meal');
const Order = require('../models/Order');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Checkout — only logged-in users can place an order.
router.post(
  '/',
  requireAuth,
  [
    body('items').isArray({ min: 1 }).withMessage('Your cart is empty.'),
    body('fulfillment').isIn(['delivery', 'pickup']).withMessage('Choose delivery or pickup.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    try {
      const { items, fulfillment, deliveryAddress, notes } = req.body;

      // Re-price every item server-side from the database — never trust client-sent prices.
      const orderItems = [];
      let subtotal = 0;
      for (const line of items) {
        const meal = await Meal.findById(line.mealId);
        if (!meal || !meal.available) {
          return res.status(400).json({ error: `A meal in your cart is no longer available.` });
        }
        const size = meal.sizes.find((s) => s.label === line.sizeLabel);
        if (!size) {
          return res.status(400).json({ error: `Selected size for ${meal.name} is unavailable.` });
        }
        const quantity = Math.max(1, parseInt(line.quantity, 10) || 1);
        const lineTotal = size.price * quantity;
        subtotal += lineTotal;
        orderItems.push({
          meal: meal._id,
          name: meal.name,
          sizeLabel: size.label,
          unitPrice: size.price,
          quantity,
        });
      }

      if (fulfillment === 'delivery' && !deliveryAddress) {
        return res.status(400).json({ error: 'A delivery address is required.' });
      }

      const order = await Order.create({
        user: req.user._id,
        items: orderItems,
        fulfillment,
        deliveryAddress: deliveryAddress || '',
        subtotal,
        total: subtotal, // no tax/delivery-fee calculation wired up yet — add here if needed
        notes: notes || '',
      });

      res.status(201).json(order);
    } catch (err) {
      res.status(500).json({ error: 'Could not place your order. Please try again.' });
    }
  }
);

// A logged-in user's own order history
router.get('/mine', requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// Admin: every order
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json(order);
});

module.exports = router;
