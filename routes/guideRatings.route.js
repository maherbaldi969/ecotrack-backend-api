const express = require('express');
const router = express.Router();
const guideRatingsController = require('../controllers/guideRatings.controller');

// POST /guide-ratings/update - update guide rating
router.post('/update', guideRatingsController.updateClassement);

// GET /guide-ratings/top - get top guides
router.get('/top', guideRatingsController.getTopGuides);

module.exports = router;
