const pool = require('../config/db');

const RecommendationHistory = {
  create: async (data) => {
    const sql = `
      INSERT INTO ec_recommendations_history (user_id, recommendation_type, item_id)
      VALUES (?, ?, ?)
    `;
    const values = [
      data.user_id,
      data.recommendation_type,
      data.item_id
    ];
    const [result] = await pool.query(sql, values);
    return result.insertId;
  },

  findByUserId: async (userId) => {
    const sql = `SELECT * FROM ec_recommendations_history WHERE user_id = ? ORDER BY created_at DESC`;
    const [rows] = await pool.query(sql, [userId]);
    return rows;
  },

  deleteByUserId: async (userId) => {
    const sql = `DELETE FROM ec_recommendations_history WHERE user_id = ?`;
    const [result] = await pool.query(sql, [userId]);
    return result.affectedRows;
  }
};

module.exports = RecommendationHistory;
