const pool = require('../config/db');

// Get user info by userId
exports.getUserById = async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await pool.query(
      'SELECT ID as id, user_login as name, user_email as email, user_registered as created_at FROM wp_users WHERE ID = ?',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching user by id:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
