const path = require('path');
const fs = require('fs');
const multer = require('multer');
const pool = require('../config/db');
const apiResponse = require('../utils/apiResponse');

// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '..', 'uploads', 'tour');
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  },
});
const upload = multer({ storage: storage });
exports.uploadTourAssets = upload.array('images', 5); // max 5 images

// ✅ Fonction principale : créer un tour + uploader ses images
exports.createTour = async (req, res) => {
  const { title, description, location_point, duration, price } = req.body;
  const guide_id = req.user?.id || req.body.guide_id;

  if (!title || !description || !location_point || !duration || !price || !guide_id) {
    return apiResponse.error(res, null, 'Missing required fields', 400);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 🚫 Vérifier l'unicité
    const [existingTour] = await connection.query(
      `
      SELECT t.id FROM ec_tours t
      JOIN ec_tour_guides tg ON t.id = tg.tour_id
      WHERE t.title = ? AND t.location_point = ? AND tg.guide_id = ?
      `,
      [title, location_point, guide_id]
    );
    if (existingTour.length > 0) {
      await connection.rollback();
      return apiResponse.error(res, null, 'Tour already exists', 409);
    }

    // ✅ 1. Insérer le tour
    const [tourResult] = await connection.query(
      `
      INSERT INTO ec_tours (title, description, location_point, duration, price)
      VALUES (?, ?, ?, ?, ?)
      `,
      [title, description, location_point, duration, price]
    );
    const tour_id = tourResult.insertId;

    // ✅ 2. Lier guide
    await connection.query(
      `
      INSERT INTO ec_tour_guides (tour_id, guide_id)
      VALUES (?, ?)
      `,
      [tour_id, guide_id]
    );

    // ✅ 3. Enregistrer les images si présentes
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const imageUrl = `/uploads/tour/${file.filename}`;
        await connection.query(
          `
          INSERT INTO ec_project_images (tour_id, image_url)
          VALUES (?, ?)
          `,
          [tour_id, imageUrl]
        );
      }
    }

    await connection.commit();

    return apiResponse.success(
      res,
      {
        id: tour_id,
        title,
        description,
        location_point,
        duration,
        price,
        guide_id,
        image_count: req.files?.length || 0,
      },
      'Tour created successfully with images',
      201
    );
  } catch (error) {
  if (connection && connection.rollback) {
    try { await connection.rollback(); } catch (e) { /* ignore */ }
  }
  console.error('Error creating tour:', error);
  return apiResponse.error(res, error, 'Failed to create tour');
} finally {
  if (connection && connection.release) {
    try { connection.release(); } catch (e) { /* ignore */ }
  }
}
};
