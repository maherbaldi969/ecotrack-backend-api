require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const bodyParser = require("body-parser");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const reviewsRoutes = require("./routes/reviewsRoutes");
const guideRatingsRoutes = require("./routes/guideRatingsRoutes");
const preferencesRoutes = require("./routes/preferencesRoutes");
const recommendationsRoutes = require("./routes/recommendationsRoutes");
const activityRoutes = require("./routes/activityRoutes");

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Serve static files from uploads directory
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Basic route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to Ecotrack Backend API" });
});

// Test route
app.get('/test', (req, res) => {
  res.send('Test route works');
});

const authRoutes = require('./routes/auth.route');
const messagesRoutes = require('./routes/messages.route');
const toursRoutes = require('./routes/tours.route');
const supportTicketsRoutes = require('./routes/supportTickets.route');
const offlineCacheRoutes = require('./routes/offlineCache.route');
const socialSharesRoutes = require('./routes/socialShares.route');
const commentsRoutes = require('./routes/comments.route');
const reviewsRoutes = require('./routes/reviews.route');
const guideRatingsRoutes = require('./routes/guideRatings.route');
const userMetaRoutes = require('./routes/userMeta.route');
const alertsRoutes = require('./routes/alerts.route');
const userPreferencesRoutes = require('./routes/userPreferences.route');
const recommendationsRoutes = require('./routes/recommendations.route');
const searchRoutes = require('./routes/search.route');


// TODO: Import and use routes here
app.use('/auth', authRoutes);
app.use('/messages', messagesRoutes);
app.use('/tours', toursRoutes);
app.use('/alerts', alertsRoutes);
app.use('/user/preferences', userPreferencesRoutes);
app.use('/recommendations', recommendationsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/support/tickets', supportTicketsRoutes);
app.use('/offline-cache', offlineCacheRoutes);
app.use('/social-shares', socialSharesRoutes);
app.use('/comments', commentsRoutes);
app.use('/reviews', reviewsRoutes);
app.use('/guide-ratings', guideRatingsRoutes);
app.use('/user-meta', userMetaRoutes);

<<<<<<< HEAD
const server = app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Please free the port and try again.`);
    process.exit(1);
  } else {
    console.error('Server error:', error);
  }
});
=======
app.use("/reviews", reviewsRoutes);
app.use("/guide-ratings", guideRatingsRoutes);
app.use("/preferences", preferencesRoutes);
app.use("/recommendations", recommendationsRoutes);
app.use("/history", activityRoutes);

app.use("/booking", bookingRoutes);
app.use("/payment", paymentRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// Pour tester la connection de base

(async () => {
  try {
    const [rows] = await pool.query("SELECT 1");
    console.log("Database connection successful:", rows);
  } catch (err) {
    console.error("Database connection failed:", err.message);
  }
})();
>>>>>>> 1c14080380d259b8017e9bc27352f68a718959b3
