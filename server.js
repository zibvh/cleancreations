require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const connectDB = require('./config/db');
const seed = require('./config/seed');

const authRoutes = require('./routes/auth');
const mealRoutes = require('./routes/meals');
const orderRoutes = require('./routes/orders');
const planRoutes = require('./routes/plans');
const subscriptionRoutes = require('./routes/subscriptions');
const blogRoutes = require('./routes/blog');

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/blog', blogRoutes);

// Page routes — plain multi-page site, no framework/router needed
const pages = [
  'index',
  'menu',
  'meal',
  'cart',
  'checkout',
  'login',
  'signup',
  'account',
  'subscriptions',
  'blog',
  'post',
  'admin',
];
pages.forEach((page) => {
  const route = page === 'index' ? '/' : `/${page}`;
  app.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', `${page}.html`));
  });
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => seed())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Clean Creations Eats server running on port ${PORT}`);
    });
  });
