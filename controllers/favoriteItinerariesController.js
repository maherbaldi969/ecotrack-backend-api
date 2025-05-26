const pool = require('../config/db');

// Ajouter un favori (POST)
exports.addFavorite = async (req, res) => {
  const { user_id, itinerary_id, itinerary_name, latitude, longitude } = req.body;
  if (!user_id || !itinerary_id || !itinerary_name || !latitude || !longitude) {
    return res.status(400).json({ message: 'Champs manquants' });
  }
  try {
    await pool.query(
      'INSERT IGNORE INTO ec_favorite_itineraries (user_id, itinerary_id, itinerary_name, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      [user_id, itinerary_id, itinerary_name, latitude, longitude]
    );
    res.status(201).json({ message: 'Favori ajouté' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err });
  }
};

// Afficher les favoris d’un utilisateur (GET)
exports.getFavoritesByUser = async (req, res) => {
  const { user_id } = req.params;
  try {
    const [rows] = await pool.query(
      'SELECT * FROM ec_favorite_itineraries WHERE user_id = ?',
      [user_id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err });
  }
};