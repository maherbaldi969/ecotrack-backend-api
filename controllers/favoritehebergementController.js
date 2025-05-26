const pool = require('../config/db');

// Ajouter un favori hébergement (POST)
exports.addFavorite = async (req, res) => {
  const { user_id, hebergement_id, hebergement_name, latitude, longitude } = req.body;
  
  // Validation des champs requis
  if (!user_id || !hebergement_id || !hebergement_name || !latitude || !longitude) {
    return res.status(400).json({ message: 'Champs manquants' });
  }
  
  try {
    await pool.query(
      'INSERT IGNORE INTO ec_favorite_hebergements (user_id, hebergement_id, hebergement_name, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      [user_id, hebergement_id, hebergement_name, latitude, longitude]
    );
    res.status(201).json({ message: 'Hébergement favori ajouté avec succès' });
  } catch (err) {
    console.error('Erreur lors de l\'ajout du favori:', err);
    res.status(500).json({ message: 'Erreur serveur lors de l\'ajout du favori', error: err.message });
  }
};

// Récupérer les hébergements favoris d'un utilisateur (GET)
exports.getFavoritesByUser = async (req, res) => {
  const { user_id } = req.params;
  
  // Validation de l'ID utilisateur
  if (!user_id) {
    return res.status(400).json({ message: 'ID utilisateur requis' });
  }
  
  try {
    const [rows] = await pool.query(
      'SELECT id, hebergement_id, hebergement_name, latitude, longitude, date_added FROM ec_favorite_hebergements WHERE user_id = ? ORDER BY date_added DESC',
      [user_id]
    );
    
    res.status(200).json({
      message: 'Favoris récupérés avec succès',
      count: rows.length,
      data: rows
    });
  } catch (err) {
    console.error('Erreur lors de la récupération des favoris:', err);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des favoris', error: err.message });
  }
};

// Supprimer un favori hébergement (DELETE) - Bonus
exports.removeFavorite = async (req, res) => {
  const { user_id, hebergement_id } = req.params;
  
  if (!user_id || !hebergement_id) {
    return res.status(400).json({ message: 'ID utilisateur et ID hébergement requis' });
  }
  
  try {
    const [result] = await pool.query(
      'DELETE FROM ec_favorite_hebergements WHERE user_id = ? AND hebergement_id = ?',
      [user_id, hebergement_id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Favori non trouvé' });
    }
    
    res.status(200).json({ message: 'Hébergement favori supprimé avec succès' });
  } catch (err) {
    console.error('Erreur lors de la suppression du favori:', err);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression du favori', error: err.message });
  }
};

// Vérifier si un hébergement est en favori (GET) - Bonus
exports.checkFavorite = async (req, res) => {
  const { user_id, hebergement_id } = req.params;
  
  if (!user_id || !hebergement_id) {
    return res.status(400).json({ message: 'ID utilisateur et ID hébergement requis' });
  }
  
  try {
    const [rows] = await pool.query(
      'SELECT COUNT(*) as count FROM ec_favorite_hebergements WHERE user_id = ? AND hebergement_id = ?',
      [user_id, hebergement_id]
    );
    
    const isFavorite = rows[0].count > 0;
    res.status(200).json({ 
      is_favorite: isFavorite,
      message: isFavorite ? 'Hébergement en favori' : 'Hébergement non favori'
    });
  } catch (err) {
    console.error('Erreur lors de la vérification du favori:', err);
    res.status(500).json({ message: 'Erreur serveur lors de la vérification', error: err.message });
  }
};