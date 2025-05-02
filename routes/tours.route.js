const express = require("express");
const router = express.Router();
const toursController = require("../controllers/tours.controller");

// Existing routes...

// GET images for a tour by id
router.get('/:id/images', toursController.getTourImages);

// POST add an image for a tour by id
router.post('/:id/images', toursController.uploadTourImage, toursController.addTourImage);

module.exports = router;
