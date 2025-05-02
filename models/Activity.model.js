const pool = require('../config/db');

const Activity = {
  findAll: async () => {
    const sql = 'SELECT * FROM ec_activities_programme';
    const [rows] = await pool.execute(sql);
    return rows;
  },

  create: async (activity) => {
    const { name, description, duration, price, category } = activity;
    const sql = `
      INSERT INTO ec_activities_programme (name, description, duration, price, category)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await pool.execute(sql, [name, description, duration, price, category]);
    return { id: result.insertId, name, description, duration, price, category };
  },

  findRecommended: async (preferences) => {
    let { activity_types, duration, budget } = preferences;
    if (!activity_types || activity_types.length === 0) {
      return [];
    }
    if (!Array.isArray(activity_types)) {
      activity_types = [activity_types];
    }
    duration = duration ? parseInt(duration) : Number.MAX_SAFE_INTEGER;
    budget = budget ? parseFloat(budget) : Number.MAX_SAFE_INTEGER;

    // Build placeholders for activity_types
    const placeholders = activity_types.map(() => '?').join(',');

    const sql = `
      SELECT * FROM ec_activities_programme
      WHERE category IN (${placeholders})
      AND duration <= ?
      AND CAST(REPLACE(price, '€', '') AS DECIMAL(10,2)) <= ?
    `;

    const params = [...activity_types, duration, budget];
    const [rows] = await pool.execute(sql, params);
    return rows;
  }
};

module.exports = Activity;
