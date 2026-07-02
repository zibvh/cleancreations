const express = require('express');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
});

function issueToken(res, user) {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

router.post(
  '/signup',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Enter a valid email.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    try {
      const email = req.body.email.toLowerCase().trim();
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ error: 'An account with that email already exists.' });
      }
      const user = await User.create({
        name: req.body.name.trim(),
        email,
        password: req.body.password,
      });
      issueToken(res, user);
      res.status(201).json(user.toSafeJSON());
    } catch (err) {
      res.status(500).json({ error: 'Could not create account. Please try again.' });
    }
  }
);

router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }
    issueToken(res, user);
    res.json(user.toSafeJSON());
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong logging in.' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json(req.user.toSafeJSON());
});

router.put('/me', requireAuth, async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    if (name) req.user.name = name.trim();
    if (phone !== undefined) req.user.phone = phone.trim();
    if (address) req.user.address = address;
    await req.user.save();
    res.json(req.user.toSafeJSON());
  } catch (err) {
    res.status(400).json({ error: 'Could not update your profile.' });
  }
});

module.exports = router;
