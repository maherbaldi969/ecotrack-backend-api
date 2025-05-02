const db = require('../config/db');
const fs = require('fs');
const path = require('path');

// GET /badges - Retrieve all badges available
exports.getAllBadges = async (req, res) => {
  try {
    const [badges] = await db.query('SELECT * FROM ec_badges');
    res.status(200).json(badges);
  } catch (error) {
    console.error('Erreur lors de la récupération des badges :', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des badges.' });
  }
};

exports.createBadge = async (req, res) => {
  console.log('Received req.body:', req.body);
  console.log('Received req.file:', req.file);

  // Trim keys in req.body to handle trailing spaces
  const trimmedBody = {};
  for (const key in req.body) {
    if (Object.hasOwnProperty.call(req.body, key)) {
      trimmedBody[key.trim()] = req.body[key];
    }
  }

  const { name, description, reward, level_points, criteria } = trimmedBody;
  const iconFile = req.file;

  // Validation des champs requis
  if (!name || !description || !reward || !level_points || !criteria || !iconFile) {
    // Supprimez le fichier téléchargé si la validation échoue
    if (iconFile && iconFile.path) {
      fs.unlink(iconFile.path, (err) => {
        if (err) console.error('Échec de la suppression du fichier téléchargé :', err);
      });
    }
    return res.status(400).json({
      error: 'Tous les champs (name, description, reward, level_points, criteria, icon) sont requis.',
    });
  }

  try {
    const iconFilename = iconFile.filename;

    const sql = `
      INSERT INTO ec_badges (name, icon, description, reward, level_points, criteria, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    await db.query(sql, [name, iconFilename, description, reward, parseInt(level_points, 10), criteria]);

    res.status(201).json({ success: true, message: 'Badge créé avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la création du badge :', error);

    // Supprimez le fichier téléchargé si l'insertion dans la base de données échoue
    if (iconFile && iconFile.path) {
      fs.unlink(iconFile.path, (err) => {
        if (err) console.error('Échec de la suppression du fichier téléchargé :', err);
      });
    }

    res.status(500).json({ error: 'Erreur lors de la création du badge.' });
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
    console.error('Erreur lors du déblocage du badge :', error);
    res.status(500).json({ error: 'Erreur lors du déblocage du badge.' });
  }
};

// GET /users/:user_id/badges - Retrieve badges unlocked by a user
exports.getUserBadges = async (req, res) => {
  const { user_id } = req.params;

  if (!user_id) {
    return res.status(400).json({ error: 'user_id est requis.' });
  }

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
    console.error('Erreur lors de la récupération des badges utilisateur :', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des badges utilisateur.' });
  }
};