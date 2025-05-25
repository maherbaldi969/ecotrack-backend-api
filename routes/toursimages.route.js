const express = require("express");
const router = express.Router({ mergeParams: true });
const multer = require("multer");
const toursImageController = require("../controllers/toursimage.controller");

// Configure multer for image upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/tour/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// Update existing routes
router.get("/get/:tourId", toursImageController.getTourImages); // Get all images for a tour
// POST add a new image for a tour
router.post(
  "/add/:tourId",toursImageController.uploadTourImages,toursImageController.addTourImage
); // Add new image
router.put(
  "/put/:imageId",
  upload.single("image"),
  toursImageController.updateTourImage
); // Update specific image
router.delete("/delete/:imageId", toursImageController.deleteTourImage); // Delete specific image

module.exports = router;