const pool = require('../config/db');
const bcrypt = require('bcrypt');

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

const wpHash = require('wordpress-hash-node');

// Register a new user
exports.register = async (req, res) => {
  const { user_login, user_email, user_pass, display_name, role } = req.body;

  if (!user_login || !user_email || !user_pass || !display_name || !role) {
    return res.status(400).json({ message: 'All fields are required: user_login, user_email, user_pass, display_name, role' });
  }

  try {
    const [existingUsers] = await pool.query(
      'SELECT * FROM wp_users WHERE user_login = ? OR user_email = ?',
      [user_login, user_email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'Username or email already exists' });
    }

    // ✅ Hash password using WordPress-style hash
    const hashedPassword = wpHash.HashPassword(user_pass);

    const [result] = await pool.query(
      'INSERT INTO wp_users (user_login, user_email, user_pass, display_name, user_registered) VALUES (?, ?, ?, ?, NOW())',
      [user_login, user_email, hashedPassword, display_name]
    );

    // ✅ Serialize role like WordPress
    const serializedRole = `a:1:{s:${role.length}:"${role}";b:1;}`;
    await pool.query(
      "INSERT INTO wp_usermeta (user_id, meta_key, meta_value) VALUES (?, 'wp_capabilities', ?)",
      [result.insertId, serializedRole]
    );

    res.status(201).json({ 
      message: 'User registered successfully',
      userId: result.insertId 
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
