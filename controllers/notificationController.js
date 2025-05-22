const pool = require("../config/db");

// Create a new notification
exports.createNotification = async (req, res) => {
  const { user_id, message, type, is_read, created_at } = req.body;

  console.log("Received message:", message); // Debug log

  try {
    const sql = `
      INSERT INTO ec_notifications (user_id, message, type, is_read, created_at)
      VALUES (?, ?, ?, ?, ?)
    `;

    await pool.query(sql, [
      user_id,
      message,
      type,
      is_read ?? 0, // default to 0 if not passed
      created_at ?? new Date(), // default to now if not passed
    ]);

    res.status(201).json({ message: "Notification created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create notification" });
  }
};

// Get notifications for a specific user
exports.getUserNotifications = async (req, res) => {
  const userId = req.params.userId;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM ec_notifications WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
};