const pool = require('../config/db');

async function getMeta(req, res) {
  try {
    const user_id = req.params.userId;
    const key = req.query.key;
    if (!key) {
      return res.status(400).json({ error: 'meta key is required' });
    }
    const sql = `
      SELECT meta_value
      FROM wp_usermeta
      WHERE user_id = ? AND meta_key = ?
      LIMIT 1
    `;
    const [rows] = await pool.execute(sql, [user_id, key]);
    if (rows.length > 0) {
      res.json({ meta_value: rows[0].meta_value });
    } else {
      res.status(404).json({ error: 'Meta not found' });
    }
  } catch (error) {
    console.error('Error getting user meta:', error);
    res.status(500).json({ error: 'Failed to get user meta' });
  }
}

async function getStats(req, res) {
  // Placeholder for user meta stats implementation
  res.status(501).json({ error: 'Not implemented' });
}

module.exports = {
  getMeta,
  getStats,
};
