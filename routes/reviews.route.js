const express = require('express');
const router = express.Router();
const reviewsController = require('../controllers/reviews.controller');

// POST /reviews - submit a review
router.post('/', reviewsController.soumettreAvis);

// GET /reviews/average/:commentId - get average rating for a comment
router.get('/average/:commentId', reviewsController.calculerNoteMoyenne);

// GET /reviews/filter - filter reviews by keyword
router.get('/filter', reviewsController.filtrerAvisParMotCle);

module.exports = router;
