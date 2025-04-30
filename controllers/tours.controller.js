const pool = require('../config/db');
const apiResponse = require('../utils/apiResponse');

exports.getAllTours = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, title, description, location_point, duration, price
      FROM ec_tours
    `);
    return apiResponse.success(res, rows, 'Tours retrieved successfully');
  } catch (error) {
    return apiResponse.error(res, error, 'Failed to retrieve tours');
  }
};

exports.createTour = async (req, res) => {
  // TODO: Implement logic to create a new tour
  res.json({ message: 'Create tour - not implemented yet' });
};

exports.getTourById = async (req, res) => {
  const tourId = req.params.id;
  console.log(`Fetching tour with id: ${tourId}`);

  try {
    const [rows] = await pool.query(`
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
    `, [tourId]);

    console.log('Query result:', rows);

    if (rows.length === 0) {
      return apiResponse.error(res, null, 'Tour not found', 404);
    }

    return apiResponse.success(res, rows[0], 'Tour retrieved successfully');
  } catch (error) {
    console.error('Error retrieving tour:', error);
    return apiResponse.error(res, error, 'Failed to retrieve tour');
  }
};


exports.getTourGuides = async (req, res) => {
  const tourId = req.params.id;
  try {
    const [rows] = await pool.query(`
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
    `, [tourId]);

    if (rows.length === 0) {
      return apiResponse.error(res, null, 'No guides found for this tour', 404);
    }

    return apiResponse.success(res, rows, 'Guides retrieved successfully');
  } catch (error) {
    console.error('Error retrieving tour guides:', error);
    return apiResponse.error(res, error, 'Failed to retrieve guides for tour');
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
      query += ' AND tg.language LIKE ?';
      params.push(`%${langue}%`);
    }
    const [rows] = await pool.query(query, params);
    return apiResponse.success(res, rows, 'Filtered tours retrieved successfully');
  } catch (error) {
    console.error('Error filtering tours:', error);
    return apiResponse.error(res, error, 'Failed to filter tours');
  }
};


