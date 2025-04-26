const pool = require('../config/db');

const WeatherAlert = {
  create: async (alert) => {
    const { tour_id, alert_message, severity_level, issued_at, is_seen = false, is_offline_cached = false, zone = null } = alert;
    const [result] = await pool.query(
      "INSERT INTO ec_weather_alerts (tour_id, alert_message, severity_level, issued_at, is_seen, is_offline_cached, zone) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [tour_id, alert_message, severity_level, issued_at, is_seen, is_offline_cached, zone]
    );
    return result.insertId;
  },

  getActiveAlerts: async (user_id) => {
    // Filter alerts that are not seen and not expired (issued within last 24 hours)
    const [rows] = await pool.query(
      "SELECT a.* FROM ec_weather_alerts a WHERE a.is_seen = false AND a.issued_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)"
    );
    return rows;
  },

  getAlertHistory: async () => {
    const [rows] = await pool.query(
      "SELECT * FROM ec_weather_alerts ORDER BY issued_at DESC"
    );
    return rows;
  },

  getById: async (id) => {
    const [rows] = await pool.query(
      "SELECT * FROM ec_weather_alerts WHERE id = ?",
      [id]
    );
    return rows[0];
  },

  update: async (id, alert) => {
    const { alert_message, severity_level, issued_at, is_seen, is_offline_cached, zone } = alert;
    const [result] = await pool.query(
      "UPDATE ec_weather_alerts SET alert_message = ?, severity_level = ?, issued_at = ?, is_seen = ?, is_offline_cached = ?, zone = ? WHERE id = ?",
      [alert_message, severity_level, issued_at, is_seen, is_offline_cached, zone, id]
    );
    return result.affectedRows;
  },

  markAsSeen: async (id) => {
    const [result] = await pool.query(
      "UPDATE ec_weather_alerts SET is_seen = true WHERE id = ?",
      [id]
    );
    return result.affectedRows;
  },

  delete: async (id) => {
    const [result] = await pool.query(
      "DELETE FROM ec_weather_alerts WHERE id = ?",
      [id]
    );
    return result.affectedRows;
  }
};

module.exports = WeatherAlert;
