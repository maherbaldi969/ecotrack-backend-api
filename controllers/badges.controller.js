const db = require('../config/db');

// GET /badges - Retrieve all badges available
exports.getAllBadges = async (req, res) => {
  try {
    const [badges] = await db.query('SELECT * FROM ec_badges');
    res.status(200).json(badges);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des badges.' });
  }
};

// POST /badges/unlock - Unlock a badge for a user
exports.unlockBadge = async (req, res) => {
  const { user_id, badge_id } = req.body;

  if (!user_id || !badge_id) {
    return res.status(400).json({ error: 'user_id et badge_id sont requis.' });
  }

  try {
    // Check if badge already unlocked
    const [existing] = await db.query(
      'SELECT * FROM ec_user_badges WHERE user_id = ? AND badge_id = ?',
      [user_id, badge_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Badge déjà débloqué.' });
    }

    // Unlock the badge
    await db.query(
      'INSERT INTO ec_user_badges (user_id, badge_id, earned_at) VALUES (?, ?, NOW())',
      [user_id, badge_id]
    );

    res.status(201).json({ success: true, message: 'Badge débloqué avec succès.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors du déblocage du badge.' });
  }
};

// GET /users/:user_id/badges - Retrieve badges unlocked by a user
exports.getUserBadges = async (req, res) => {
  const { user_id } = req.params;

  try {
    const [badges] = await db.query(
      `SELECT b.*, ub.earned_at 
       FROM ec_badges b
       JOIN ec_user_badges ub ON b.id = ub.badge_id
       WHERE ub.user_id = ?`,
      [user_id]
    );

    res.status(200).json(badges);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des badges utilisateur.' });
  }
};
