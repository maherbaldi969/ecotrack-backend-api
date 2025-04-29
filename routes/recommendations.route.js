const express = require('express');
const router = express.Router();
const recommendationsController = require('../controllers/recommendations.controller');

router.get('/api/recommendations/:userId', recommendationsController.getRecommendations);
router.post('/api/recommendations/history', recommendationsController.saveRecommendationHistory);
router.put('/api/recommendations/refresh/:userId', recommendationsController.refreshRecommendations);

module.exports = router;
