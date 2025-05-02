const pool = require('../config/db');
const apiResponse = require('../utils/apiResponse');

// Existing controller methods here...

// Multer setup for image upload to uploads/tour/
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '..', 'uploads', 'tour');
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});
const multerUpload = multer({ storage: storage });

exports.uploadTourImage = multerUpload.single('image');

exports.getTourImages = async (req, res) => {
  const tourId = req.params.id;
  try {
    const [rows] = await pool.query(`
      SELECT id, tour_id, image_url, description, created_at, updated_at
      FROM ec_project_images
      WHERE tour_id = ?
      ORDER BY created_at DESC
    `, [tourId]);

    return apiResponse.success(res, rows, 'Tour images retrieved successfully');
  } catch (error) {
    console.error('Error retrieving tour images:', error);
    return apiResponse.error(res, error, 'Failed to retrieve tour images');
  }
};

exports.addTourImage = async (req, res) => {
  const tourId = req.params.id;

  if (!req.file) {
    return apiResponse.error(res, null, 'Image file is required', 400);
  }

  const imageUrl = `/uploads/tour/${req.file.filename}`;
  const description = req.body.description || null;

  try {
    const [result] = await pool.query(`
      INSERT INTO ec_project_images (tour_id, image_url, description)
      VALUES (?, ?, ?)
    `, [tourId, imageUrl, description]);

    return apiResponse.success(res, { id: result.insertId, tour_id: tourId, image_url: imageUrl, description }, 'Tour image added successfully');
  } catch (error) {
    console.error('Error adding tour image:', error);
    return apiResponse.error(res, error, 'Failed to add tour image');
  }
};
