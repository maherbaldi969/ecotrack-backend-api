const pool = require("../config/db");
const apiResponse = require("../utils/apiResponse");

exports.getAllTours = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, title, description, location_point, duration, price
      FROM ec_tours
    `);
    return apiResponse.success(res, rows, "Tours retrieved successfully");
  } catch (error) {
    return apiResponse.error(res, error, "Failed to retrieve tours");
  }
};

exports.createTour = async (req, res) => {
  const { title, description, location_point, duration, price } = req.body;
  const guide_id = req.user?.id || req.body.guide_id;

  // Validate required fields
  if (
    !title ||
    !description ||
    !location_point ||
    !duration ||
    !price ||
    !guide_id
  ) {
    return apiResponse.error(res, null, "Missing required fields", 400);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Create the tour
    const [tourResult] = await connection.query(
      `
      INSERT INTO ec_tours (title, description, location_point, duration, price)
      VALUES (?, ?, ?, ?, ?)
    `,
      [title, description, location_point, duration, price]
    );

    const tour_id = tourResult.insertId;

    // 2. Link guide to tour (simplified - without optional fields)
    await connection.query(
      `
      INSERT INTO ec_tour_guides (tour_id, guide_id)
      VALUES (?, ?)
    `,
      [tour_id, guide_id]
    );

    await connection.commit();

    const newTour = {
      id: tour_id,
      title,
      description,
      location_point,
      duration,
      price,
      guide_id,
    };

    return apiResponse.success(res, newTour, "Tour created successfully", 201);
  } catch (error) {
    await connection.rollback();
    console.error("Error creating tour:", error);
    return apiResponse.error(res, error, "Failed to create tour");
  } finally {
    connection.release();
  }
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

// Update tour
exports.updateTour = async (req, res) => {
  const tourId = req.params.tourId;
  const { title, description, location_point, duration, price } = req.body;

  try {
    const [result] = await pool.query(
      `
      UPDATE ec_tours 
      SET 
        title = ?,
        description = ?,
        location_point = ?,
        duration = ?,
        price = ?
      WHERE id = ?
    `,
      [title, description, location_point, duration, price, tourId]
    );

    if (result.affectedRows === 0) {
      return apiResponse.error(res, null, "Tour not found", 404);
    }

    return apiResponse.success(res, null, "Tour updated successfully");
  } catch (error) {
    console.error("Error updating tour:", error);
    return apiResponse.error(res, error, "Failed to update tour");
  }
};

// Delete a tour
exports.deleteTour = async (req, res) => {
  const tourId = req.params.tourId;
  const guideId = req.user?.id; // Or from params if needed

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Delete from ec_tour_guides first (foreign key constraint)
    await connection.query(
      "DELETE FROM ec_tour_guides WHERE tour_id = ? AND guide_id = ?",
      [tourId, guideId]
    );

    // 2. Delete tour images
    await connection.query("DELETE FROM ec_project_images WHERE tour_id = ?", [
      tourId,
    ]);

    // 3. Delete the tour
    const [result] = await connection.query(
      "DELETE FROM ec_tours WHERE id = ?",
      [tourId]
    );

    await connection.commit();

    if (result.affectedRows === 0) {
      return apiResponse.error(res, null, "Tour not found", 404);
    }

    return apiResponse.success(res, null, "Tour deleted successfully");
  } catch (error) {
    await connection.rollback();
    console.error("Error deleting tour:", error);
    return apiResponse.error(res, error, "Failed to delete tour");
  } finally {
    connection.release();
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

exports.getToursByGuide = async (req, res) => {
  const guide_id = req.user?.id || req.params.guide_id;

  if (!guide_id) {
    return apiResponse.error(res, null, "Guide ID is required", 400);
  }

  const connection = await pool.getConnection();
  try {
    const [tours] = await connection.query(
      `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.location_point,
        t.duration,
        t.price
      FROM ec_tours t
      INNER JOIN ec_tour_guides tg ON t.id = tg.tour_id
      WHERE tg.guide_id = ?
      `,
      [guide_id]
    );

    if (tours.length === 0) {
      return apiResponse.success(res, [], "No tours found for this guide");
    }

    return apiResponse.success(res, tours, "Tours retrieved successfully");
  } catch (error) {
    console.error("Error fetching tours:", error);
    return apiResponse.error(res, error, "Failed to retrieve tours");
  } finally {
    connection.release();
  }
};