const pool = require('../config/db');

const UserPreference = {
  findByUserId: async (userId) => {
    const sql = `SELECT * FROM ec_user_preferences WHERE user_id = ?`;
    const [rows] = await pool.query(sql, [userId]);
    return rows.length > 0 ? rows[0] : null;
  },

  create: async (userId, data) => {
    const sql = `
      INSERT INTO ec_user_preferences (user_id, activity_types, duration, budget, languages)
      VALUES (?, ?, ?, ?, ?)
    `;
    const values = [
      userId,
      data.activity_types ? JSON.stringify(data.activity_types) : null,
      data.duration || null,
      data.budget || null,
      data.languages ? JSON.stringify(data.languages) : null
    ];
    const [result] = await pool.query(sql, values);
    return result.insertId;
  },

  update: async (userId, data) => {
    const sql = `
      UPDATE ec_user_preferences
      SET activity_types = ?, duration = ?, budget = ?, languages = ?
      WHERE user_id = ?
    `;
    const values = [
      data.activity_types ? JSON.stringify(data.activity_types) : null,
      data.duration || null,
      data.budget || null,
      data.languages ? JSON.stringify(data.languages) : null,
      userId
    ];
    const [result] = await pool.query(sql, values);
    return result.affectedRows;
  },

  upsert: async (userId, data) => {
    const existing = await UserPreference.findByUserId(userId);
    if (existing) {
      return await UserPreference.update(userId, data);
    } else {
      return await UserPreference.create(userId, data);
    }
  }
};

module.exports = UserPreference;
