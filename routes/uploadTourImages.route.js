const express = require('express');
const router = express.Router();
const tourCtrl = require('../controllers/uploadTourImages.controller.js');

// Créer un tour + upload images
router.post('/', tourCtrl.uploadTourAssets, tourCtrl.createTour);

module.exports = router;