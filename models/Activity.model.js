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
  }
};

module.exports = Activity;
