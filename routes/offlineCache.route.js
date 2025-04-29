const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Save cache info - sauvegarderCarte
router.post('/sauvegarderCarte', async (req, res) => {
  const { user_id, cache_type, file_path } = req.body;
  if (!user_id || !cache_type || !file_path) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO ec_offline_cache (user_id, cache_type, file_path, created_at) VALUES (?, ?, ?, NOW())',
      [user_id, cache_type, file_path]
    );
    res.status(201).json({ message: 'Cache saved', id: result.insertId });
  } catch (error) {
    console.error('Error saving cache:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Sync data - synchroniserDonnees
router.post('/synchroniserDonnees', async (req, res) => {
  const { user_id, caches } = req.body; // caches is an array of cache objects to sync
  if (!user_id || !Array.isArray(caches)) {
    return res.status(400).json({ error: 'Missing required fields or invalid caches array' });
  }
  try {
    // For simplicity, delete existing caches for user and insert new ones
    await pool.query('DELETE FROM ec_offline_cache WHERE user_id = ?', [user_id]);
    const insertPromises = caches.map(cache => {
      return pool.query(
        'INSERT INTO ec_offline_cache (user_id, cache_type, file_path, created_at) VALUES (?, ?, ?, ?)',
        [user_id, cache.cache_type, cache.file_path, cache.created_at || new Date()]
      );
    });
    await Promise.all(insertPromises);
    res.status(200).json({ message: 'Caches synchronized' });
  } catch (error) {
    console.error('Error synchronizing caches:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Get caches for a user
router.get('/:userId', async (req, res) => {
  const userId = req.params.userId;
  try {
    const [rows] = await pool.query('SELECT * FROM ec_offline_cache WHERE user_id = ?', [userId]);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching caches:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

module.exports = router;
