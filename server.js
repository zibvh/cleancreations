require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const connectDB = require('./config/db');
const seed = require('./config/seed');

const authRoutes = require('./routes/auth');
const contentRoutes = require('./routes/content');
const menuRoutes = require('./routes/menu');
const reservationRoutes = require('./routes/reservations');
const messageRoutes = require('./routes/messages');

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false, // kept simple for this template; tighten before going fully live
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/messages', messageRoutes);

// Page routes (multi-page site, no framework needed)
const pages = ['index', 'menu', 'about', 'gallery', 'reservations', 'contact', 'admin'];
pages.forEach((page) => {
  const route = page === 'index' ? '/' : `/${page}`;
  app.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', `${page}.html`));
  });
});

// 404 fallback
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => seed())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Clean Creations server running on port ${PORT}`);
    });
  });
