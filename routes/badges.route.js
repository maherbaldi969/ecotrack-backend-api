const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const badgesController = require('../controllers/badges.controller');

// Ensure uploads/icons directory exists
const uploadDir = 'uploads/icons/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration for badge icons
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return cb(new Error('Seuls les fichiers PNG, JPG et JPEG sont autorisés.'));
    }
    cb(null, true);
  },
});

// GET /badges - Retrieve all badges
router.get('/badges', badgesController.getAllBadges);

// POST /badges/unlock - Unlock a badge for a user
router.post('/badges/unlock', badgesController.unlockBadge);

// POST /badges - Create a new badge with image upload
router.post('/badges', upload.single('icon'), badgesController.createBadge);

// GET /users/:user_id/badges - Retrieve badges unlocked by a user
router.get('/users/:user_id/badges', badgesController.getUserBadges);

module.exports = router;