const pool = require('../config/db');

async function posterCommentaire(req, res) {
  try {
    const { comment_post_ID, user_id, comment_content } = req.body;
    const sql = `
      INSERT INTO wp_comments (comment_post_ID, user_id, comment_content)
      VALUES (?, ?, ?)
    `;
    const [result] = await pool.execute(sql, [comment_post_ID, user_id, comment_content]);
    res.status(201).json({ insertId: result.insertId });
  } catch (error) {
    console.error('Error posting comment:', error);
    res.status(500).json({ error: 'Failed to post comment' });
  }
}

async function modererCommentaire(req, res) {
  try {
    const comment_ID = req.params.id;
    const { isApproved } = req.body;
    const sql = `
      UPDATE wp_comments
      SET comment_approved = ?
      WHERE comment_ID = ?
    `;
    const [result] = await pool.execute(sql, [isApproved ? 1 : 0, comment_ID]);
    if (result.affectedRows > 0) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Comment not found' });
    }
  } catch (error) {
    console.error('Error moderating comment:', error);
    res.status(500).json({ error: 'Failed to moderate comment' });
  }
}

module.exports = {
  posterCommentaire,
  modererCommentaire,
};
