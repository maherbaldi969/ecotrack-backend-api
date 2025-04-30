const pool = require('../../config/db');

const User = {
  getGuides: async () => {
    const sql = `
      SELECT u.ID, u.user_login
      FROM wp_users u
      INNER JOIN wp_usermeta um ON u.ID = um.user_id
      WHERE um.meta_key = 'wp_capabilities'
        AND um.meta_value LIKE '%guide%'
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },

  getTourGuidesWithNames: async () => {
    const sql = `
      SELECT tg.guide_id, tg.tour_id, u.user_login AS guide_name
      FROM ec_tour_guides tg
      JOIN wp_users u ON tg.guide_id = u.ID
      ORDER BY tg.tour_id
    `;
    const [rows] = await pool.query(sql);
    return rows;
  }
};

module.exports = User;
