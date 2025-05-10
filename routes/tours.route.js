const express = require("express");
const router = express.Router();
const toursController = require("../controllers/tours.controller");

// GET all tours
router.get("/", toursController.getAllTours);

// GET filtered tours by query params
router.get("/filter", toursController.filterTours);

// GET a tour by id
router.get("/:id", toursController.getTourById);

// GET guides for a tour by id
router.get("/:id/guides", toursController.getTourGuides);

// POST create a new tour
router.post("/add", toursController.createTour);

// POST create a new tour
router.delete("/delete/:id", toursController.deleteTour);

// POST create a new tour
router.put("/update/:id", toursController.updateTour);


router.get('/:guide_id/tours', toursController.getToursByGuide);

module.exports = router;