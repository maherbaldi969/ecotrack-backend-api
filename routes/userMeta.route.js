const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const userMetaController = require('../controllers/userMeta.controller');
const fs = require('fs');

// Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../uploads/profiles');
    // Ensure directory exists
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `${timestamp}${ext}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    // Accept only image files
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  },
  // Fix for MulterError: Unexpected field
  // Accept only the field name 'profileImage'
  fields: [{ name: 'profileImage', maxCount: 1 }]
});

// Existing GET routes
router.get('/:userId/meta', userMetaController.getMeta);
router.get('/:userId/stats', userMetaController.getStats);

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  if (err.message === 'Only image files are allowed!') {
    return res.status(400).json({ error: 'Upload failed: Only image files are allowed. Please select a valid image file.' });
  }
  next(err);
});

// New POST route for profile image upload
router.post('/:userId/profile-image', upload.single('profileImage'), userMetaController.uploadProfileImage);

module.exports = router;
