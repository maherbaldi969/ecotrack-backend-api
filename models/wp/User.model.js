const pool = require('../../config/db');

const User = {
  getGuides: async () => {
    const sql = `
      SELECT u.ID, u.user_login, u.user_email
      FROM wp_users u
      INNER JOIN wp_usermeta um ON u.ID = um.user_id
      WHERE um.meta_key = 'wp_capabilities'
        AND um.meta_value LIKE '%guide%'
    `;
    const [rows] = await pool.query(sql);
    return rows;
  }
};

module.exports = User;
