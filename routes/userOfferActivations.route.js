const express = require('express');
const router = express.Router();
const userOfferActivationsController = require('../controllers/userOfferActivations.controller');

// POST /user-offer-activations - activate an offer for a user
router.post('/', userOfferActivationsController.activateOffer);

// PUT /user-offer-activations/:id - leave a review on an activated offer
router.put('/:id', userOfferActivationsController.leaveReview);

// GET /user-offer-activations/:userId - get activations of a user
router.get('/:userId', userOfferActivationsController.getActivationsByUser);

module.exports = router;
