const pool = require("../config/db");

async function soumettreAvis(req, res) {
  try {
    const { comment_id, rating, review_date } = req.body;
    const reviewDate = review_date ? new Date(review_date) : new Date();
    const sql = `
      INSERT INTO ec_reviews (comment_id, rating, review_date)
      VALUES (?, ?, ?)
    `;
    const [result] = await pool.execute(sql, [comment_id, rating, reviewDate]);
    res.status(201).json({ insertId: result.insertId });
  } catch (error) {
    console.error("Error submitting review:", error);
    res.status(500).json({ error: "Failed to submit review" });
  }
}

async function calculerNoteMoyenne(req, res) {
  try {
    const comment_id = req.params.commentId;
    const sql = `
      SELECT AVG(rating) as average_rating
      FROM ec_reviews
      WHERE comment_id = ?
    `;
    const [rows] = await pool.execute(sql, [comment_id]);
    if (rows.length > 0) {
      res.json({ average_rating: rows[0].average_rating });
    } else {
      res.status(404).json({ error: "No reviews found for this comment" });
    }
  } catch (error) {
    console.error("Error calculating average rating:", error);
    res.status(500).json({ error: "Failed to calculate average rating" });
  }
}

async function filtrerAvisParMotCle(req, res) {
  try {
    const keyword = req.query.keyword;
    if (!keyword) {
      return res
        .status(400)
        .json({ error: "Keyword query parameter is required" });
    }
    const sql = `
      SELECT r.*
      FROM ec_reviews r
      JOIN wp_comments c ON r.comment_id = c.comment_ID
      WHERE c.comment_content LIKE ?
    `;
    const [rows] = await pool.execute(sql, ["%" + keyword + "%"]);
    res.json(rows);
  } catch (error) {
    console.error("Error filtering reviews:", error);
    res.status(500).json({ error: "Failed to filter reviews" });
  }
}

module.exports = {
  soumettreAvis,
  calculerNoteMoyenne,
  filtrerAvisParMotCle,
};
