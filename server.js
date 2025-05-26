require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const bodyParser = require("body-parser");
const path = require("path");
const WebSocket = require("ws");

const badgesRoutes = require('./routes/badges.route');
const levelsRoutes = require('./routes/levels.route');
const usersRoutes = require('./routes/users.route');
const groupRoutes = require('./routes/group.route');
const redisTestRoutes = require('./routes/redis-test');
const resetRoutes = require("./routes/resetPasswordRoutes");
// Middleware pour parser les formulaires multipart
const tourRoutes = require('./routes/uploadTourImages.route.js');


const app = express();
const port = process.env.PORT || 3000;
//555
const multer = require("multer");

app.use(cors());

// Serve static uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Use multer middleware only on routes that need it (already done in badges.route.js)

// Use body parser after multer routes to avoid conflicts
app.use(bodyParser.json());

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
const toursImagesRoutes = require("./routes/toursimages.route");
const supportTicketsRoutes = require("./routes/supportTickets.route");
const offlineCacheRoutes = require("./routes/offlineCache.route");
const userMetaRoutes = require("./routes/userMeta.route");
const userPreferencesRoutes = require("./routes/userPreferences.route");
const searchRoutes = require("./routes/search.route");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const preferencesRoutes = require("./routes/preferencesRoutes");
const activityRoutes = require("./routes/activityRoutes");
const recommendationsRoutes = require("./routes/recommendations.route");
const guidesRoutes = require("./routes/guides.route");
const partnerOffersRoutes = require("./routes/partnerOffers.route");
const userOfferActivationsRoutes = require("./routes/userOfferActivations.route");
const programsActivitiesRoutes = require("./routes/programsActivities.route");
const preferenceProgrammeRoutes = require("./routes/preferenceProgramme.route");
const notificationRoute = require("./routes/notificationsRoute");

const alertsRoutes = require("./routes/alerts.route");
const evaluationsRoutes = require("./routes/evaluations");
const favoriteItinerariesRoutes = require("./routes/favoriteItinerariesRoute.js");
const favoritehebergementsRoutes = require("./routes/favoritehebergementsRoute.js");



// Route pour les favoris d'itinéraires
app.use("/favorites", favoriteItinerariesRoutes);
app.use("/favorites", favoritehebergementsRoutes);
// Use routes
app.use("/auth", authRoutes);
app.use("/messages", messagesRoutes);
app.use("/programs-activities", programsActivitiesRoutes);
app.use("/preference-programme", preferenceProgrammeRoutes);
app.use("/tours", toursRoutes);
app.use("/tours/images", toursImagesRoutes);
app.use("/user/preferences", userPreferencesRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/support/tickets", supportTicketsRoutes);
app.use("/offline-cache", offlineCacheRoutes);
app.use("/user-meta", userMetaRoutes);
app.use("/preferences", preferencesRoutes);
app.use("/history", activityRoutes);
app.use("/booking", bookingRoutes);
app.use("/payment", paymentRoutes);
app.use("/recommendations", recommendationsRoutes);
app.use("/guides", guidesRoutes);
app.use("/partner-offers", partnerOffersRoutes);
app.use("/user-offer-activations", userOfferActivationsRoutes);
app.use("/api/alertes", alertsRoutes);
app.use("/api/evaluations", evaluationsRoutes);
// Enregistrement des routes
app.use("/api/recommendations", recommendationsRoutes);
app.use("/groups", groupRoutes);
app.use('/redis', redisTestRoutes);

app.use('/api/badges', badgesRoutes);
app.use('/api/levels', levelsRoutes);
app.use('/api/users', usersRoutes);

app.use("/notifications", notificationRoute);
app.use("/auth", resetRoutes); 


// Autoriser l'accès aux images statiques
app.use('/api/tours', tourRoutes);
app.use('/uploads/tour', express.static(path.join(__dirname, 'uploads', 'tour')));

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Enhanced error handling middleware to log full error details
app.use((err, req, res, next) => {
  console.error('Global error handler caught an error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message,
    stack: err.stack
  });
});

const server = app.listen(port, "0.0.0.0", () => {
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

const wss = new WebSocket.Server({ server });

// Map to store connected clients and their userIds
const clients = new Map();

wss.on("connection", (ws, req) => {
  console.log("New WebSocket connection");

  // Listen for messages from clients
  ws.on("message", async (message) => {
    try {
      const data = JSON.parse(message);

      // Expecting data to have type and payload
      if (data.type === "register") {
        // Register userId with this connection
        const userId = data.payload.userId;
        clients.set(userId, ws);
        console.log(`User ${userId} registered for WebSocket`);
      } else if (data.type === "message") {
        // Handle incoming chat message
        const { senderId, receiverId, contenu, date } = data.payload;

        if (!senderId || !receiverId || !contenu) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "Missing required fields",
            })
          );
          return;
        }

        // Save message to DB
        const sql =
          "INSERT INTO ec_messages (senderId, receiverId, contenu, date) VALUES (?, ?, ?, ?)";
        const [result] = await pool.query(sql, [
          senderId,
          receiverId,
          contenu,
          date || new Date(),
        ]);

        // Prepare message to send to clients
        const savedMessage = {
          id: result.insertId,
          senderId,
          receiverId,
          contenu,
          date: date || new Date(),
        };

        // Send message to sender
        if (clients.has(senderId)) {
          clients
            .get(senderId)
            .send(JSON.stringify({ type: "message", payload: savedMessage }));
        }

        // Send message to receiver
        if (clients.has(receiverId)) {
          clients
            .get(receiverId)
            .send(JSON.stringify({ type: "message", payload: savedMessage }));
        }
      } else if (data.type === "group_message") {
        const { senderId, groupId, contenu, date } = data.payload;

        if (!senderId || !groupId || !contenu) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "Missing required fields for group message",
            })
          );
          return;
        }

        // Vérifier que l'expéditeur est membre du groupe
        const [memberCheck] = await pool.query(
          'SELECT * FROM ec_chat_group_members WHERE group_id = ? AND user_id = ?',
          [groupId, senderId]
        );
        
        if (memberCheck.length === 0) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "User is not a member of this group",
            })
          );
          return;
        }

        // Enregistrer le message dans la base de données
        const sql = 'INSERT INTO ec_messages (senderId, group_id, contenu, date) VALUES (?, ?, ?, ?)';
        const [result] = await pool.query(sql, [
          senderId,
          groupId,
          contenu,
          date || new Date(),
        ]);

        // Récupérer les informations de l'expéditeur
        const [senderInfo] = await pool.query(
          'SELECT user_login FROM wp_users WHERE ID = ?',
          [senderId]
        );

        // Récupérer tous les membres du groupe
        const [groupMembers] = await pool.query(
          'SELECT user_id FROM ec_chat_group_members WHERE group_id = ?',
          [groupId]
        );

        // Préparer le message à envoyer
        const messageToSend = {
          id: result.insertId,
          senderId: senderId,
          senderName: senderInfo[0]?.user_login || "Unknown",
          groupId: groupId,
          contenu: contenu,
          date: date || new Date(),
        };

        // Envoyer le message à tous les membres connectés
        groupMembers.forEach((member) => {
          const memberWs = clients.get(member.user_id);
          if (memberWs) {
            memberWs.send(
              JSON.stringify({
                type: "group_message",
                payload: messageToSend,
              })
            );
          }
        });
      }
    } catch (error) {
      console.error("WebSocket message handling error:", error);
      ws.send(
        JSON.stringify({ type: "error", message: "Invalid message format" })
      );
    }
  });

  ws.on("close", () => {
    // Remove user from clients map on disconnect
    for (const [userId, clientWs] of clients.entries()) {
      if (clientWs === ws) {
        clients.delete(userId);
        console.log(`User ${userId} disconnected from WebSocket`);
        break;
      }
    }
  });
});
