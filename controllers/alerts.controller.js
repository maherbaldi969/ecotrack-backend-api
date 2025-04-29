const db = require('../config/db');

// 1. Récupérer toutes les alertes pour un utilisateur
exports.getAlertsByUser = async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await db.query(
      'SELECT * FROM ec_alerte WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error('Erreur lors de la récupération des alertes:', err);
    res.status(500).json({ error: 'Erreur lors de la récupération des alertes' });
  }
};

// 2. Créer une nouvelle alerte
exports.createAlert = async (req, res) => {
  const { user_id, title, message } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO ec_alerte (user_id, title, message) VALUES (?, ?, ?)',
      [user_id, title, message]
    );
    // Fetch the inserted alert by insertId
    const [rows] = await db.query('SELECT * FROM ec_alerte WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Erreur lors de la création de l\'alerte:', err);
    res.status(500).json({ error: 'Erreur lors de la création de l\'alerte' });
  }
};

// 3. Mettre à jour le statut d'une alerte
exports.updateAlertStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const [result] = await db.query(
      'UPDATE ec_alerte SET status = ?, updated_at = NOW() WHERE id = ?',
      [status, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Alerte non trouvée' });
    }
    const [rows] = await db.query('SELECT * FROM ec_alerte WHERE id = ?', [id]);
    res.status(200).json(rows[0]);
  } catch (err) {
    console.error('Erreur lors de la mise à jour de l\'alerte:', err);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'alerte' });
  }
};

// 4. Supprimer une alerte
exports.deleteAlert = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM ec_alerte WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Alerte non trouvée' });
    }
    res.status(200).json({ message: 'Alerte supprimée avec succès' });
  } catch (err) {
    console.error('Erreur lors de la suppression de l\'alerte:', err);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'alerte' });
  }
};
