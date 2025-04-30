require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
//555
// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Basic routes
app.get("/", (req, res) => {
  res.json({ message: "Welcome to Ecotrack Backend API" });
});

app.get("/test", (req, res) => {
  res.send("Test route works");
});

// Import des routes (vérifiez que tous ces fichiers existent)
const authRoutes = require("./routes/auth.route");
const messagesRoutes = require("./routes/messages.route");
const toursRoutes = require("./routes/tours.route");
const supportTicketsRoutes = require("./routes/supportTickets.route");
const offlineCacheRoutes = require("./routes/offlineCache.route");
const socialSharesRoutes = require("./routes/socialShares.route");
const commentsRoutes = require("./routes/comments.route");
const reviewsRoutes = require("./routes/reviews.route");
const guideRatingsRoutes = require("./routes/guideRatings.route");
const userMetaRoutes = require("./routes/userMeta.route");
const userPreferencesRoutes = require("./routes/userPreferences.route");
const searchRoutes = require("./routes/search.route");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const preferencesRoutes = require("./routes/preferencesRoutes");
const activityRoutes = require("./routes/activityRoutes");
const recommendationsRoutes = require("./routes/recommendations.route");
const guidesRoutes = require("./routes/guides.route");

const alertsRoutes = require("./routes/alerts.route");
const evaluationsRoutes = require("./routes/evaluations");

// Use routes
app.use("/auth", authRoutes);
app.use("/messages", messagesRoutes);
app.use("/tours", toursRoutes);
app.use("/user/preferences", userPreferencesRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/support/tickets", supportTicketsRoutes);
app.use("/offline-cache", offlineCacheRoutes);
app.use("/social-shares", socialSharesRoutes);
app.use("/comments", commentsRoutes);
app.use("/reviews", reviewsRoutes);
app.use("/guide-ratings", guideRatingsRoutes);
app.use("/user-meta", userMetaRoutes);
app.use("/preferences", preferencesRoutes);
app.use("/history", activityRoutes);
app.use("/booking", bookingRoutes);
app.use("/payment", paymentRoutes);
app.use("/recommendations", recommendationsRoutes);
app.use("/guides", guidesRoutes);
app.use("/api/alertes", alertsRoutes);
app.use("/api/evaluations", evaluationsRoutes);
// Enregistrement des routes
app.use('/api/recommendations', recommendationsRoutes);

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

const server = app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${port} is already in use. Please free the port and try again.`
    );
    process.exit(1);
  } else {
    console.error("Server error:", error);
  }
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

