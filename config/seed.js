require('dotenv').config();
const mongoose = require('mongoose');
const slugify = require('slugify');
const User = require('../models/User');
const Meal = require('../models/Meal');
const Plan = require('../models/Plan');
const BlogPost = require('../models/BlogPost');

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const existing = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!existing) {
      await User.create({
        name: process.env.ADMIN_NAME || 'Owner',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Admin account created for ${adminEmail}`);
    }
  }

  if ((await Meal.countDocuments()) === 0) {
    const starterMeals = [
      {
        name: 'Grilled Salmon Bowl',
        description: 'Wild salmon, quinoa, charred broccolini, avocado, herb yogurt.',
        category: 'Bowls',
        menuType: 'both',
        allergens: ['fish', 'dairy'],
        ingredients: ['Wild salmon', 'Quinoa', 'Broccolini', 'Avocado', 'Herb yogurt', 'Lemon'],
        tags: ['gluten-free', 'chef-pick'],
        images: ['/images/meal-salmon-bowl.jpg'],
        sizes: [
          { label: 'Regular', price: 16, calories: 540, protein: 38, carbs: 42, fat: 22 },
          { label: 'Large', price: 21, calories: 720, protein: 50, carbs: 56, fat: 29 },
        ],
      },
      {
        name: 'Harvest Grain Bowl',
        description: 'Farro, roasted squash, kale, pepitas, maple tahini.',
        category: 'Bowls',
        menuType: 'both',
        allergens: ['sesame', 'tree nuts'],
        ingredients: ['Farro', 'Roasted squash', 'Kale', 'Pepitas', 'Maple tahini dressing'],
        tags: ['vegan'],
        images: ['/images/meal-harvest-bowl.jpg'],
        sizes: [
          { label: 'Regular', price: 13, calories: 480, protein: 14, carbs: 68, fat: 16 },
          { label: 'Large', price: 17, calories: 640, protein: 19, carbs: 90, fat: 21 },
        ],
      },
      {
        name: 'Herb-Roasted Chicken Plate',
        description: 'Free-range chicken, root vegetables, pan jus.',
        category: 'Mains',
        menuType: 'both',
        allergens: [],
        ingredients: ['Chicken breast', 'Carrots', 'Potatoes', 'Rosemary', 'Pan jus'],
        tags: ['gluten-free'],
        images: ['/images/meal-chicken-plate.jpg'],
        sizes: [
          { label: 'Regular', price: 15, calories: 560, protein: 46, carbs: 38, fat: 20 },
        ],
      },
      {
        name: 'Overnight Oats',
        description: 'Rolled oats, chia, almond milk, seasonal fruit.',
        category: 'Breakfast',
        menuType: 'online',
        allergens: ['tree nuts'],
        ingredients: ['Rolled oats', 'Chia seeds', 'Almond milk', 'Seasonal fruit', 'Honey'],
        tags: ['vegetarian'],
        images: ['/images/meal-oats.jpg'],
        sizes: [{ label: 'Regular', price: 7, calories: 340, protein: 10, carbs: 52, fat: 11 }],
      },
      {
        name: 'Garlic Roasted Greens',
        description: 'Seasonal greens, chili flake, lemon.',
        category: 'Sides',
        menuType: 'both',
        allergens: [],
        ingredients: ['Seasonal greens', 'Garlic', 'Chili flake', 'Lemon', 'Olive oil'],
        tags: ['vegan', 'gluten-free'],
        images: ['/images/meal-greens.jpg'],
        sizes: [{ label: 'Regular', price: 6, calories: 120, protein: 3, carbs: 10, fat: 8 }],
      },
      {
        name: 'Flourless Chocolate Cake',
        description: 'Sea salt, whipped cream.',
        category: 'Desserts',
        menuType: 'both',
        allergens: ['eggs', 'dairy'],
        ingredients: ['Dark chocolate', 'Eggs', 'Butter', 'Sea salt', 'Whipped cream'],
        tags: ['gluten-free'],
        images: ['/images/meal-cake.jpg'],
        subscriptionEligible: false,
        sizes: [{ label: 'Slice', price: 8, calories: 410, protein: 6, carbs: 38, fat: 27 }],
      },
    ];

    for (const m of starterMeals) {
      const slug = slugify(m.name, { lower: true, strict: true });
      await Meal.create({ ...m, slug });
    }
    console.log('Starter meals created');
  }

  if ((await Plan.countDocuments()) === 0) {
    await Plan.insertMany([
      { name: '5 Meals / Week', mealsPerWeek: 5, pricePerWeek: 70, description: 'Great for solo weekday lunches.' },
      { name: '10 Meals / Week', mealsPerWeek: 10, pricePerWeek: 130, description: 'Covers lunch and dinner on weekdays.' },
      { name: '14 Meals / Week', mealsPerWeek: 14, pricePerWeek: 175, description: 'Full coverage, every day, two meals a day.' },
    ]);
    console.log('Starter subscription plans created');
  }

  if ((await BlogPost.countDocuments()) === 0) {
    const posts = [
      {
        title: 'Why We Cook With Whole Ingredients',
        excerpt: 'A look at why we skip the shortcuts most kitchens rely on.',
        body: 'Every dish we make starts with ingredients you could buy yourself at a farmers market. No pre-made bases, no additives to extend shelf life. It takes more work, but it is the only way we know how to cook food that actually tastes like what it is.',
        coverImage: '/images/blog-1.jpg',
      },
      {
        title: 'How Our Weekly Subscription Works',
        excerpt: 'From choosing your meals to what shows up at your door.',
        body: 'Pick a plan, choose your meals for the week, and we handle the rest. Meals are cooked fresh and delivered on your chosen day. You can pause or cancel anytime from your account — no phone calls required.',
        coverImage: '/images/blog-2.jpg',
      },
    ];
    for (const p of posts) {
      const slug = slugify(p.title, { lower: true, strict: true });
      await BlogPost.create({ ...p, slug });
    }
    console.log('Starter blog posts created');
  }
}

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
