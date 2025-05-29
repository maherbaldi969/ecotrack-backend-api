const express = require("express");
const router = express.Router();
const toursController = require("../controllers/tours.controller");
const multer = require("multer");
const upload = multer({ dest: "uploads/tour" });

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

// DELETE a tour by id
router.delete("/delete/:id", toursController.deleteTour);

// PUT update a tour by id
router.put("/update/:id",upload.array("images"),toursController.updateTour);

// GET tours by guide
router.get('/guide/:guide_id/tours', toursController.getToursByGuide);

router.get('/:guide_id/tours', toursController.getToursByGuide);


// Nouvelles routes pour le filtrage et la recherche
router.get('/filter', toursController.filterTours);

module.exports = router;