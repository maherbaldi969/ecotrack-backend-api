const pool = require('../config/db');

const PreferenceProgramme = {
  findByUserId: async (user_id) => {
    const sql = 'SELECT * FROM ec_preferences_programme WHERE user_id = ?';
    const [rows] = await pool.execute(sql, [user_id]);
    return rows.length > 0 ? rows[0] : null;
  },

  upsert: async (preference) => {
    const { user_id, duration, budget, categories } = preference;
    const sql = `
      INSERT INTO ec_preferences_programme (user_id, duration, budget, categories)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        duration = VALUES(duration),
        budget = VALUES(budget),
        categories = VALUES(categories)
    `;
    const [result] = await pool.execute(sql, [user_id, duration, budget, categories]);
    return result;
  }
};

module.exports = PreferenceProgramme;
