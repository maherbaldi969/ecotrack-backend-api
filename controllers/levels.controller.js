const db = require('../config/db');

// GET /levels - Retrieve all user levels
exports.getAllLevels = async (req, res) => {
  try {
    const [levels] = await db.query('SELECT * FROM ec_user_levels');
    res.status(200).json(levels);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des niveaux utilisateur.' });
  }
};

// GET /users/:user_id/level - Calculate and retrieve the current level of a user based on points
exports.getUserLevel = async (req, res) => {
  const { user_id } = req.params;

  try {
    // Calculate total points of the user
    const [points] = await db.query(
      `SELECT SUM(b.level_points) AS total_points
       FROM ec_badges b
       JOIN ec_user_badges ub ON b.id = ub.badge_id
       WHERE ub.user_id = ?`,
      [user_id]
    );

    const totalPoints = points[0]?.total_points || 0;

    // Find the corresponding level
    const [levels] = await db.query(
      `SELECT * FROM ec_user_levels WHERE required_points <= ? ORDER BY required_points DESC LIMIT 1`,
      [totalPoints]
    );

    const currentLevel = levels[0] || null;

    res.status(200).json({ totalPoints, currentLevel });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors du calcul du niveau utilisateur.' });
  }
};
