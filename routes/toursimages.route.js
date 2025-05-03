const express = require('express');
const router = express.Router({ mergeParams: true });
const toursImageController = require('../controllers/toursimage.controller');

// GET all images for a tour
router.get('/get', toursImageController.getTourImages);

// POST add a new image for a tour
router.post('/add', toursImageController.uploadTourImage, toursImageController.addTourImage);

module.exports = router;
