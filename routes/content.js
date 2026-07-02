const express = require('express');
const Content = require('../models/Content');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Public: fetch site content (used by every page to render text/images)
router.get('/', async (req, res) => {
  try {
    let content = await Content.findOne({ key: 'site' });
    if (!content) {
      content = await Content.create({ key: 'site' });
    }
    res.json(content);
  } catch (err) {
    res.status(500).json({ error: 'Could not load site content.' });
  }
});

// Admin only: update site content
router.put('/', requireAdmin, async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.key; // never let key be overwritten
    const content = await Content.findOneAndUpdate(
      { key: 'site' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(content);
  } catch (err) {
    res.status(400).json({ error: 'Could not save changes. Check the fields and try again.' });
  }
});

module.exports = router;
