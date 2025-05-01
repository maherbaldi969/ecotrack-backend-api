const db = require('../config/db');
const RecommendationHistory = require('../models/RecommendationHistory.model');
const UserPreference = require('../models/UserPreference.model');
const Activity = require('../models/Activity.model');

// Récupérer les recommandations pour un utilisateur

// Récupérer les recommandations pour un utilisateur
exports.getRecommendations = async (req, res) => {
  const userId = req.params.userId;
  try {
    // Change table name to ec_recommendations_history and adjust query to fetch recommendations
    const [rows] = await db.query(
      'SELECT recommendation_type, item_id, created_at FROM ec_recommendations_history WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    res.status(200).json({ data: rows });
  } catch (error) {
    console.error('Erreur lors de la récupération des recommandations:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Nouvelle méthode pour obtenir des activités recommandées basées sur les préférences utilisateur
exports.getRecommendedActivities = async (req, res) => {
  const userId = req.query.user_id;
  if (!userId) {
    return res.status(400).json({ error: 'Missing user_id query parameter' });
  }
  try {
    const preferences = await UserPreference.findByUserId(userId);
    if (!preferences) {
      return res.status(404).json({ error: 'User preferences not found' });
    }
    const recommendedActivities = await Activity.findRecommended(preferences);
    res.status(200).json({ data: recommendedActivities });
  } catch (error) {
    console.error('Erreur lors de la récupération des activités recommandées:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.saveRecommendationHistory = async (req, res) => {
  const { user_id, recommendation_type, item_id } = req.body;
  try {
    await RecommendationHistory.create({ user_id, recommendation_type, item_id });
    res.status(201).json({ message: 'Historique enregistré avec succès' });
  } catch (error) {
    console.error('Erreur lors de l\'enregistrement de l\'historique:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.refreshRecommendations = async (req, res) => {
  const userId = req.params.userId;
  try {
    // Stored procedure refresh_recommendations does not exist
    // Placeholder logic for refreshing recommendations
    console.warn('refresh_recommendations stored procedure not found. Refresh logic not implemented.');
    res.status(200).json({ message: 'Refresh recommendations feature not implemented yet.' });
  } catch (error) {
    console.error('Erreur lors du rafraîchissement des recommandations:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};
