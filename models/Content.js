const mongoose = require('mongoose');

// A single flexible "site content" document. Everything the owner can edit
// from the admin dashboard lives here, so the site can be restyled with
// text/image changes without ever touching code.
const contentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // e.g. 'site'
    restaurantName: { type: String, default: 'Clean Creations' },
    tagline: { type: String, default: 'Real food, honestly made.' },
    heroImage: { type: String, default: '/images/hero.jpg' },
    aboutTitle: { type: String, default: 'Our Story' },
    aboutBody: { type: String, default: '' },
    aboutImage: { type: String, default: '/images/about.jpg' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    hours: [
      {
        day: String,
        time: String,
      },
    ],
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      tiktok: { type: String, default: '' },
    },
    gallery: [{ type: String }], // array of image URLs
  },
  { timestamps: true }
);

module.exports = mongoose.model('Content', contentSchema);
