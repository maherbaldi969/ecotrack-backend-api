const express = require('express');
const router = express.Router();
const recommendationsController = require('../controllers/recommendations.controller');

// Endpoint pour récupérer les recommandations d'un utilisateur
router.get('/:userId', recommendationsController.getRecommendations);

// Endpoint pour enregistrer l'historique des consultations
router.post('/history', recommendationsController.saveRecommendationHistory);

// Endpoint pour rafraîchir les recommandations d'un utilisateur
router.put('/refresh/:userId', recommendationsController.refreshRecommendations);

// New endpoint for recommended activities based on user preferences
router.get('/activities/recommendations', recommendationsController.getRecommendedActivities);

module.exports = router;
