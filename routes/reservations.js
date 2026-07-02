const express = require('express');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const Reservation = require('../models/Reservation');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { error: 'Too many requests. Please try again later.' },
});

const reservationValidation = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').isEmail().withMessage('Enter a valid email.'),
  body('phone').trim().notEmpty().withMessage('Phone number is required.'),
  body('partySize').isInt({ min: 1, max: 20 }).withMessage('Party size must be between 1 and 20.'),
  body('date').notEmpty().withMessage('Pick a date.'),
  body('time').notEmpty().withMessage('Pick a time.'),
];

// Public: submit a reservation request
router.post('/', submitLimiter, reservationValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  try {
    const reservation = await Reservation.create(req.body);
    res.status(201).json({ success: true, reservation });
  } catch (err) {
    res.status(400).json({ error: 'Could not submit reservation. Please try again.' });
  }
});

// Admin: view and manage reservations
router.get('/', requireAdmin, async (req, res) => {
  const reservations = await Reservation.find().sort({ createdAt: -1 });
  res.json(reservations);
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!reservation) return res.status(404).json({ error: 'Reservation not found.' });
    res.json(reservation);
  } catch (err) {
    res.status(400).json({ error: 'Could not update reservation.' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await Reservation.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
