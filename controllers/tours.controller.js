const pool = require("../config/db");
const apiResponse = require("../utils/apiResponse");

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


exports.createTour = async (req, res) => {
  // TODO: Implement logic to create a new tour
  res.json({ message: "Create tour - not implemented yet" });
};

exports.getTourById = async (req, res) => {
  const tourId = req.params.id;
  console.log(`Fetching tour with id: ${tourId}`);

  try {
    const [rows] = await pool.query(
      `
      SELECT 
        t.id,
        t.wp_post_id,
        t.title,
        t.description,
        t.location_point,
        t.duration,
        t.price,
        p.post_title,
        p.post_content
      FROM ec_tours t
      LEFT JOIN wp_posts p ON t.wp_post_id = p.ID
      WHERE t.id = ?
    `,
      [tourId]
    );

    console.log("Query result:", rows);

    if (rows.length === 0) {
      return apiResponse.error(res, null, "Tour not found", 404);
    }

    return apiResponse.success(res, rows[0], "Tour retrieved successfully");
  } catch (error) {
    console.error("Error retrieving tour:", error);
    return apiResponse.error(res, error, "Failed to retrieve tour");
  }
};

exports.getTourGuides = async (req, res) => {
  const tourId = req.params.id;
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        u.ID AS guide_id, 
        u.display_name, 
        u.user_email,
        tg.language,
        tg.experience_years,
        tg.disponibilite,
        tg.guide_image
      FROM ec_tour_guides tg
      JOIN wp_users u ON tg.guide_id = u.ID
      WHERE tg.tour_id = ?
    `,
      [tourId]
    );

    if (rows.length === 0) {
      return apiResponse.error(res, null, "No guides found for this tour", 404);
    }

    return apiResponse.success(res, rows, "Guides retrieved successfully");
  } catch (error) {
    console.error("Error retrieving tour guides:", error);
    return apiResponse.error(res, error, "Failed to retrieve guides for tour");
  }
};

exports.filterTours = async (req, res) => {
  const { langue } = req.query;
  try {
    let query = `
      SELECT DISTINCT t.id, t.wp_post_id, t.title, t.description, t.location_point, t.duration, t.price, 
             p.post_title, p.post_content
      FROM ec_tours t
      LEFT JOIN wp_posts p ON t.wp_post_id = p.ID
      LEFT JOIN ec_tour_guides tg ON t.id = tg.tour_id
      WHERE p.post_type = 'tour' AND p.post_status = 'publish'
    `;
    const params = [];
    if (langue) {
      query += " AND tg.language LIKE ?";
      params.push(`%${langue}%`);
    }
    const [rows] = await pool.query(query, params);
    return apiResponse.success(
      res,
      rows,
      "Filtered tours retrieved successfully"
    );
  } catch (error) {
    console.error("Error filtering tours:", error);
    return apiResponse.error(res, error, "Failed to filter tours");
  }
};

exports.getTourMap = async (req, res) => {

  const tourId = req.params.id;

  if (!req.file) {
    return apiResponse.error(res, null, 'Image file is required', 400);
  }

  const imageUrl = `/uploads/tour/${req.file.filename}`;
  const description = req.body.description || null;

  try {
    // First get the wp_post_id for the tour
    const [tourRows] = await pool.query(
      `
      SELECT wp_post_id FROM ec_tours WHERE id = ?
    `,
      [tourId]
    );
    if (tourRows.length === 0) {
      return apiResponse.error(res, null, "Tour not found", 404);
    }
    const wpPostId = tourRows[0].wp_post_id;
    // Get the map file URL from wp_postmeta
    const [metaRows] = await pool.query(
      `
      SELECT meta_value FROM wp_postmeta WHERE post_id = ? AND meta_key = 'tour_map_file'
    `,
      [wpPostId]
    );
    if (metaRows.length === 0) {
      return apiResponse.error(
        res,
        null,
        "Map file not found for this tour",
        404
      );
    }
    const mapUrl = metaRows[0].meta_value;
    // Redirect to the map file URL or send the URL in response
    return apiResponse.success(
      res,
      { mapUrl },
      "Tour map file retrieved successfully"
    );
  } catch (error) {
    return apiResponse.error(res, error, "Failed to retrieve tour map file");
  }
};

exports.getTourReviews = async (req, res) => {
  const tourId = req.params.id;
  try {
    // Get wp_post_id for the tour
    const [tourRows] = await pool.query(
      `
      SELECT wp_post_id FROM ec_tours WHERE id = ?
    `,
      [tourId]
    );
    if (tourRows.length === 0) {
      return apiResponse.error(res, null, "Tour not found", 404);
    }
    const wpPostId = tourRows[0].wp_post_id;
    // Get comments for the tour from wp_comments
    const [comments] = await pool.query(
      `
      SELECT comment_author, comment_content, comment_date
      FROM wp_comments
      WHERE comment_post_ID = ?
      ORDER BY comment_date DESC
    `,
      [wpPostId]
    );
    return apiResponse.success(
      res,
      comments,
      "Tour reviews retrieved successfully"
    );
  } catch (error) {
    return apiResponse.error(res, error, "Failed to retrieve tour reviews");
  }
};
