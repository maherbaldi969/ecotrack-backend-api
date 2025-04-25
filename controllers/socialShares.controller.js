const pool = require('../config/db');

exports.partagerSurReseau = async (req, res) => {
  const { user_id, post_id, platform } = req.body;

  if (!user_id || !post_id || !platform) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const query = `
      INSERT INTO ec_social_shares (user_id, post_id, platform, shared_at)
      VALUES (?, ?, ?, NOW())
    `;
    await pool.query(query, [user_id, post_id, platform]);
    res.status(201).json({ message: 'Share logged successfully' });
  } catch (error) {
    console.error('Error logging share:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getPartagesUtilisateur = async (req, res) => {
  const userId = req.params.userId;

  try {
    const query = `
      SELECT id, post_id, platform, shared_at
      FROM ec_social_shares
      WHERE user_id = ?
      ORDER BY shared_at DESC
    `;
    const [rows] = await pool.query(query, [userId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching share history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.genererLienPartage = (req, res) => {
  const postId = req.params.postId;

  const baseUrl = process.env.FRONTEND_BASE_URL || 'https://yourfrontend.com/posts';
  const shareLink = `${baseUrl}/${postId}?ref=ecotrack_share`;

  res.json({ shareLink });
};
