const express = require('express');
const router = express.Router();
const partnerOffersController = require('../controllers/partnerOffers.controller');

// POST /partner-offers - add a new partner offer
router.post('/', partnerOffersController.addPartnerOffer);

// GET /partner-offers - get all partner offers
router.get('/', partnerOffersController.getAllPartnerOffers);

module.exports = router;
