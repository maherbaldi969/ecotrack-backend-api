const pool = require('../config/db');

async function updateClassement(req, res) {
  try {
    const { guide_id } = req.body;
    if (!guide_id) {
      return res.status(400).json({ error: 'guide_id is required' });
    }
    // Calculate average rating and number of reviews for the guide
    const sqlStats = `
      SELECT 
        AVG(r.rating) AS average_rating,
        COUNT(r.id) AS number_of_reviews
      FROM ec_reviews r
      JOIN wp_comments c ON r.comment_id = c.comment_ID
      WHERE c.comment_post_ID = ?
    `;
    const [rows] = await pool.execute(sqlStats, [guide_id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'No reviews found for this guide' });
    }
    const { average_rating, number_of_reviews } = rows[0];

    // Update ec_guide_ratings table
    const sqlUpdate = `
      INSERT INTO ec_guide_ratings (guide_id, average_rating, number_of_reviews)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE
        average_rating = VALUES(average_rating),
        number_of_reviews = VALUES(number_of_reviews)
    `;
    const [result] = await pool.execute(sqlUpdate, [guide_id, average_rating, number_of_reviews]);
    res.json({ success: result.affectedRows > 0 });
  } catch (error) {
    console.error('Error updating guide rating:', error);
    res.status(500).json({ error: 'Failed to update guide rating' });
  }
}

async function getTopGuides(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const sql = `
      SELECT g.guide_id, g.average_rating, g.number_of_reviews, u.display_name
      FROM ec_guide_ratings g
      JOIN wp_users u ON g.guide_id = u.ID
      ORDER BY g.average_rating DESC, g.number_of_reviews DESC
      LIMIT ?
    `;
    const [rows] = await pool.execute(sql, [limit]);
    res.json(rows);
  } catch (error) {
    console.error('Error getting top guides:', error);
    res.status(500).json({ error: 'Failed to get top guides' });
  }
}

async function getStatistiquesGuide(req, res) {
  try {
    const guide_id = req.params.guideId;
    const sql = `
      SELECT average_rating, number_of_reviews
      FROM ec_guide_ratings
      WHERE guide_id = ?
    `;
    const [rows] = await pool.execute(sql, [guide_id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'No statistics found for this guide' });
    }
    res.json({
      average_rating: rows[0].average_rating,
      number_of_reviews: rows[0].number_of_reviews
    });
  } catch (error) {
    console.error('Error getting guide statistics:', error);
    res.status(500).json({ error: 'Failed to get guide statistics' });
  }
}

module.exports = {
  updateClassement,
  getTopGuides,
  getStatistiquesGuide,
};
