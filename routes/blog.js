const express = require('express');
const slugify = require('slugify');
const BlogPost = require('../models/BlogPost');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  const posts = await BlogPost.find({ published: true }).sort({ publishedAt: -1 });
  res.json(posts);
});

router.get('/all', requireAuth, requireAdmin, async (req, res) => {
  const posts = await BlogPost.find().sort({ publishedAt: -1 });
  res.json(posts);
});

router.get('/:slug', async (req, res) => {
  const post = await BlogPost.findOne({ slug: req.params.slug, published: true });
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  res.json(post);
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const baseSlug = slugify(req.body.title, { lower: true, strict: true });
    let slug = baseSlug;
    let count = 1;
    while (await BlogPost.findOne({ slug })) {
      slug = `${baseSlug}-${count++}`;
    }
    const post = await BlogPost.create({ ...req.body, slug });
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ error: 'Could not create the post.' });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const post = await BlogPost.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  res.json(post);
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  await BlogPost.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
