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
async function uploadProfileImage(req, res) {
  const MAX_RETRIES = 3;

  async function executeWithRetry(sql, params) {
    let attempt = 0;
    while (attempt < MAX_RETRIES) {
      try {
        return await pool.execute(sql, params);
      } catch (error) {
        if (error.code === 'ECONNRESET') {
          console.warn(`ECONNRESET error on attempt ${attempt + 1} for query: ${sql}. Retrying...`);
          attempt++;
          if (attempt === MAX_RETRIES) {
            throw error;
          }
        } else {
          throw error;
        }
      }
    }
  }

  try {
    const user_id = req.params.userId;
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const imageUrl = `/uploads/profiles/${req.file.filename}`;

    const checkSql = `
      SELECT umeta_id FROM wp_usermeta
      WHERE user_id = ? AND meta_key = 'profile_image'
      LIMIT 1
    `;
    const [rows] = await executeWithRetry(checkSql, [user_id]);

    if (rows.length > 0) {
      const updateSql = `
        UPDATE wp_usermeta
        SET meta_value = ?
        WHERE umeta_id = ?
      `;
      await executeWithRetry(updateSql, [imageUrl, rows[0].umeta_id]);
    } else {
      const insertSql = `
        INSERT INTO wp_usermeta (user_id, meta_key, meta_value)
        VALUES (?, 'profile_image', ?)
      `;
      await executeWithRetry(insertSql, [user_id, imageUrl]);
    }

    res.json({ message: 'Profile image uploaded successfully', imageUrl });
  } catch (error) {
    if (error.code === 'ECONNRESET') {
      console.error('Connection reset error during profile image upload:', error);
    } else {
      console.error('Error uploading profile image:', error);
    }
    res.status(500).json({ error: 'Failed to upload profile image' });
  }
}

module.exports.uploadProfileImage = uploadProfileImage;

module.exports = {
  getMeta,
  getStats,
  uploadProfileImage
  };
