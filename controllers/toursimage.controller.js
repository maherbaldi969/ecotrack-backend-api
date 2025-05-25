const pool = require('../config/db');
const apiResponse = require('../utils/apiResponse');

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

// Allow up to 10 images per request; change the number as you like
exports.uploadTourImages = multerUpload.array('image', 10);


exports.getTourImages = async (req, res) => {
  const tourId = req.params.tourId;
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
  const tourId = req.params.tourId;
  if (!req.files || req.files.length === 0) {
    return apiResponse.error(res, null, 'Au moins une image est requise', 400);
  }

  const inserted = [];
  for (const file of req.files) {
    const imageUrl = `/uploads/tour/${file.filename}`;
    const [result] = await pool.query(
      `INSERT INTO ec_project_images (tour_id, image_url, description)
       VALUES (?, ?, ?)`,
      [tourId, imageUrl, req.body.description || null]
    );
    inserted.push({ id: result.insertId, image_url: imageUrl });
  }
  console.log("Image inserted:", { id: result.insertId, image_url: imageUrl, description: req.body.description || null });

  return apiResponse.success(res, inserted, 'Images de tour ajoutées avec succès');
};



exports.updateTourImage = async (req, res) => {
  const imageId = req.params.imageId;

  if (!imageId) {
    return apiResponse.error(res, null, "Image ID is required", 400);
  }

  const description = req.body.description || null;
  let imageUrl = null;

  // If a new image file is uploaded, get its URL
  if (req.file) {
    imageUrl = `/uploads/tour/${req.file.filename}`;
  }

  try {
    // Check if image exists
    const [rows] = await pool.query(
      `SELECT * FROM ec_project_images WHERE id = ?`,
      [imageId]
    );

    if (rows.length === 0) {
      return apiResponse.error(res, null, "Image not found", 404);
    }

    // Update image fields (only what's provided)
    const [result] = await pool.query(
      `
      UPDATE ec_project_images 
      SET image_url = COALESCE(?, image_url),
          description = COALESCE(?, description)
      WHERE id = ?
    `,
      [imageUrl, description, imageId]
    );

    return apiResponse.success(res, { id: imageId, image_url: imageUrl, description }, "Tour image updated successfully");
  } catch (error) {
    console.error("Error updating tour image:", error);
    return apiResponse.error(res, error, "Failed to update tour image");
  }
};



exports.deleteTourImage = async (req, res) => {
  const imageId = req.params.imageId;

  if (!imageId) {
    return apiResponse.error(res, null, "Image ID is required", 400);
  }

  try {
    // Optional: get image_url before deleting to also remove the file from storage
    const [rows] = await pool.query(
      `SELECT image_url FROM ec_project_images WHERE id = ?`,
      [imageId]
    );

    if (rows.length === 0) {
      return apiResponse.error(res, null, "Image not found", 404);
    }

    const imagePath = rows[0].image_url;

    // Delete from DB
    await pool.query(`DELETE FROM ec_project_images WHERE id = ?`, [imageId]);

    // Optionally remove file from the server (requires fs)
    const fs = require('fs');
    fs.unlink(`./public${imagePath}`, (err) => {
      if (err) console.warn("File delete failed:", err);
    });

    return apiResponse.success(res, null, "Tour image deleted successfully");
  } catch (error) {
    console.error("Error deleting tour image:", error);
    return apiResponse.error(res, error, "Failed to delete tour image");
  }
};