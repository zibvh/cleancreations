// Runs automatically on server start (and can be run manually via `npm run seed`).
// Creates the first admin login and starter site content/menu if the database is empty,
// so the site is never blank on first deploy.
require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Content = require('../models/Content');
const MenuItem = require('../models/MenuItem');

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const existing = await Admin.findOne({ email: adminEmail.toLowerCase() });
    if (!existing) {
      await Admin.create({ email: adminEmail, password: adminPassword, name: 'Owner' });
      console.log(`Admin account created for ${adminEmail}`);
    }
  }

  const contentCount = await Content.countDocuments();
  if (contentCount === 0) {
    await Content.create({
      key: 'site',
      restaurantName: 'Clean Creations',
      tagline: 'Real food, honestly made.',
      aboutTitle: 'Our Story',
      aboutBody:
        'Clean Creations started with one idea: food should be simple, fresh, and made without shortcuts. Every dish on our menu is built from whole ingredients, sourced close to home, and cooked to order.',
      address: '123 Main Street, Your City',
      phone: '(555) 123-4567',
      email: 'hello@cleancreations.online',
      hours: [
        { day: 'Monday - Friday', time: '11:00 AM - 9:00 PM' },
        { day: 'Saturday - Sunday', time: '10:00 AM - 10:00 PM' },
      ],
    });
    console.log('Starter site content created');
  }

  const menuCount = await MenuItem.countDocuments();
  if (menuCount === 0) {
    await MenuItem.insertMany([
      { name: 'Citrus Herb Salad', description: 'Mixed greens, shaved fennel, orange, toasted almonds, citrus vinaigrette', price: 12, category: 'Starters', tags: ['vegan', 'gluten-free'], order: 1 },
      { name: 'Roasted Beet Hummus', description: 'House hummus, roasted beets, warm flatbread', price: 10, category: 'Starters', tags: ['vegetarian'], order: 2 },
      { name: 'Grilled Salmon Bowl', description: 'Wild salmon, quinoa, charred broccolini, avocado, herb yogurt', price: 22, category: 'Bowls', tags: ['gluten-free', 'chef-pick'], order: 1 },
      { name: 'Harvest Grain Bowl', description: 'Farro, roasted squash, kale, pepitas, maple tahini', price: 17, category: 'Bowls', tags: ['vegan'], order: 2 },
      { name: 'Herb-Roasted Chicken', description: 'Free-range chicken, root vegetables, pan jus', price: 24, category: 'Mains', order: 1 },
      { name: 'Seared Sea Bass', description: 'Market vegetables, lemon butter, crispy capers', price: 28, category: 'Mains', tags: ['gluten-free', 'chef-pick'], order: 2 },
      { name: 'Garlic Roasted Greens', description: 'Seasonal greens, chili flake, lemon', price: 8, category: 'Sides', tags: ['vegan', 'gluten-free'], order: 1 },
      { name: 'Sweet Potato Wedges', description: 'Rosemary salt, garlic aioli', price: 7, category: 'Sides', tags: ['vegetarian'], order: 2 },
      { name: 'Cold-Pressed Juice', description: 'Ask about today\'s seasonal blend', price: 6, category: 'Drinks', order: 1 },
      { name: 'Sparkling Herb Soda', description: 'House-made, rotating flavor', price: 5, category: 'Drinks', order: 2 },
      { name: 'Flourless Chocolate Cake', description: 'Sea salt, whipped cream', price: 9, category: 'Desserts', tags: ['gluten-free'], order: 1 },
    ]);
    console.log('Starter menu created');
  }
}

// Allow running as a standalone script: `npm run seed`
if (require.main === module) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(seed)
    .then(() => {
      console.log('Seed complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = seed;
