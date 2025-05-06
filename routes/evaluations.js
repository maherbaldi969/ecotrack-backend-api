const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Ajouter une évaluation
router.post('/', async (req, res) => {
  const {
    tour_id,
    user_id,
    guide_id,
    note_accompagnement,
    note_connaissance,
    note_accueil,
    note_ponctualite,
    commentaire,
  } = req.body;

  try {
    const [result] = await db.query(
      `INSERT INTO ec_evaluations 
      (tour_id, user_id, guide_id, note_accompagnement, note_connaissance, note_accueil, note_ponctualite, commentaire) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        tour_id,
        user_id,
        guide_id,
        note_accompagnement,
        note_connaissance,
        note_accueil,
        note_ponctualite,
        commentaire,
      ]
    );
    res.status(201).json({ message: 'Évaluation ajoutée avec succès', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de l\'évaluation' });
  }
});

// Récupérer les évaluations d'un guide
router.get('/guide/:guideId', async (req, res) => {
  const { guideId } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT ec_evaluations.commentaire, wp_users.user_login AS user_name, ec_evaluations.date_evaluation
       FROM ec_evaluations
       JOIN wp_users ON ec_evaluations.user_id = wp_users.ID
       WHERE guide_id = ?
       ORDER BY date_evaluation DESC`,
      [guideId]
    );

    // Format date_evaluation to YYYY-MM-DD string
    const formattedRows = rows.map(row => ({
      ...row,
      date_evaluation: row.date_evaluation ? row.date_evaluation.toISOString().split('T')[0] : null
    }));

    res.status(200).json(formattedRows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors de la récupération des évaluations' });
  }
});

// Récupérer les évaluations d'un utilisateur
router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT * FROM ec_evaluations WHERE user_id = ? ORDER BY date_evaluation DESC`,
      [userId]
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors de la récupération des évaluations' });
  }
});

// Récupérer les évaluations d'un tour
router.get('/tour/:tourId', async (req, res) => {
  const { tourId } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT * FROM ec_evaluations WHERE tour_id = ? ORDER BY date_evaluation DESC`,
      [tourId]
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur lors de la récupération des évaluations' });
  }
});

module.exports = router;
