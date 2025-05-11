const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Ajouter une évaluation - version améliorée avec validation complète et logs
router.post('/', async (req, res) => {
  console.log('Request body:', req.body);
  try {
    const {
      user_id,
      guide_id,
      note_accompagnement,
      note_connaissance,
      note_accueil,
      note_ponctualite,
      commentaire,
    } = req.body;

    // Validation complète des champs obligatoires
    if (!user_id || !guide_id) {
      return res.status(400).json({ error: 'Les champs user_id et guide_id sont obligatoires' });
    }
    if (
      note_accompagnement === undefined || note_accompagnement === null ||
      note_connaissance === undefined || note_connaissance === null ||
      note_accueil === undefined || note_accueil === null ||
      note_ponctualite === undefined || note_ponctualite === null
    ) {
      return res.status(400).json({ error: 'Toutes les notes doivent être fournies' });
    }

    // Validation des types numériques pour les notes
    const notes = [note_accompagnement, note_connaissance, note_accueil, note_ponctualite];
    for (const note of notes) {
      if (typeof note !== 'number' || note < 0 || note > 5) {
        return res.status(400).json({ error: 'Les notes doivent être des nombres entre 0 et 5' });
      }
    }

    // Construire la requête SQL avec des paramètres nommés
    const query = `
      INSERT INTO ec_evaluations 
      (user_id, guide_id, note_accompagnement, note_connaissance, note_accueil, note_ponctualite, commentaire) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    let result;
    try {
      console.log('Executing DB query with values:', [
        user_id,
        guide_id,
        note_accompagnement,
        note_connaissance,
        note_accueil,
        note_ponctualite,
        commentaire || null
      ]);
      [result] = await db.execute(query, [
        user_id,
        guide_id,
        note_accompagnement,
        note_connaissance,
        note_accueil,
        note_ponctualite,
        commentaire || null
      ]);
    } catch (dbErr) {
      console.error('Database error:', dbErr);
      return res.status(500).json({
        success: false,
        error: 'Erreur lors de l\'exécution de la requête en base de données',
        details: dbErr.message,
        stack: dbErr.stack
      });
    }

    res.status(201).json({
      success: true,
      message: 'Évaluation ajoutée avec succès',
      id: result.insertId
    });
  } catch (err) {
    // Log l'erreur complète pour le débogage
    console.error('Erreur complète:', err);

    // Réponse d'erreur détaillée
    res.status(500).json({
      success: false,
      error: 'Erreur lors de l\'ajout de l\'évaluation',
      details: err.message,
      stack: err.stack
    });
  }
});

// Other routes remain unchanged (copy from previous version)...

// Récupérer les évaluations d'un guide
router.get('/guide/:guideId', async (req, res) => {
  const { guideId } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT 
        ec_evaluations.id,
        ec_evaluations.user_id,
        ec_evaluations.guide_id,
        ec_evaluations.note_accompagnement,
        ec_evaluations.note_connaissance,
        ec_evaluations.note_accueil,
        ec_evaluations.note_ponctualite,
        ec_evaluations.commentaire,
        ec_evaluations.date_evaluation,
        wp_users.user_login AS user_name
       FROM ec_evaluations
       JOIN wp_users ON ec_evaluations.user_id = wp_users.ID
       WHERE guide_id = ?
       ORDER BY date_evaluation DESC`,
      [guideId]
    );

    const formattedRows = rows.map(row => ({
      ...row,
      date_evaluation: row.date_evaluation ? row.date_evaluation.toISOString().split('T')[0] : null,
      note_accompagnement: row.note_accompagnement ? parseFloat(row.note_accompagnement) : null,
      note_connaissance: row.note_connaissance ? parseFloat(row.note_connaissance) : null,
      note_accueil: row.note_accueil ? parseFloat(row.note_accueil) : null,
      note_ponctualite: row.note_ponctualite ? parseFloat(row.note_ponctualite) : null
    }));

    res.status(200).json({
      success: true,
      data: formattedRows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erreur lors de la récupération des évaluations' });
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
    
    const formattedRows = rows.map(row => ({
      ...row,
      date_evaluation: row.date_evaluation ? row.date_evaluation.toISOString().split('T')[0] : null,
      note_accompagnement: row.note_accompagnement ? parseFloat(row.note_accompagnement) : null,
      note_connaissance: row.note_connaissance ? parseFloat(row.note_connaissance) : null,
      note_accueil: row.note_accueil ? parseFloat(row.note_accueil) : null,
      note_ponctualite: row.note_ponctualite ? parseFloat(row.note_ponctualite) : null
    }));
    
    res.status(200).json({
      success: true,
      data: formattedRows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erreur lors de la récupération des évaluations' });
  }
});

// Supprimer la route '/tour/:tourId' qui n'est plus nécessaire
router.get('/summary/:guideId', async (req, res) => {
  const { guideId } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT 
        guide_id, 
        AVG(note_accompagnement) AS avg_accompagnement,
        AVG(note_connaissance) AS avg_connaissance,
        AVG(note_accueil) AS avg_accueil,
        AVG(note_ponctualite) AS avg_ponctualite,
        COUNT(*) AS nb_votes
       FROM ec_evaluations
       WHERE guide_id = ?
       GROUP BY guide_id`,
      [guideId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Aucune évaluation trouvée pour ce guide' 
      });
    }

    const row = rows[0];
    
    const avgRating = (
      (parseFloat(row.avg_accompagnement) || 0) + 
      (parseFloat(row.avg_connaissance) || 0) + 
      (parseFloat(row.avg_accueil) || 0) + 
      (parseFloat(row.avg_ponctualite) || 0)
    ) / 4;
    
    const result = {
      guide_id: row.guide_id,
      rating: parseFloat(avgRating.toFixed(2)),
      accompagnement: parseFloat(parseFloat(row.avg_accompagnement || 0).toFixed(2)),
      connaissance: parseFloat(parseFloat(row.avg_connaissance || 0).toFixed(2)),
      accueil: parseFloat(parseFloat(row.avg_accueil || 0).toFixed(2)),
      ponctualite: parseFloat(parseFloat(row.avg_ponctualite || 0).toFixed(2)),
      votes: row.nb_votes
    };

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Erreur lors de la récupération du résumé des évaluations' });
  }
});


module.exports = router;
