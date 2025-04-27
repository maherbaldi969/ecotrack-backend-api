const pool = require('../config/db');
const apiResponse = require('../utils/apiResponse');

exports.manualSearch = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return apiResponse.error(res, null, 'Paramètre query requis', 400);
    }
    // Simple search example: search in wp_posts post_title and post_content
    const sql = `
      SELECT ID, post_title, post_content
      FROM wp_posts
      WHERE post_title LIKE ? OR post_content LIKE ?
      LIMIT 50
    `;
    const likeQuery = '%' + query + '%';
    const [rows] = await pool.query(sql, [likeQuery, likeQuery]);
    return apiResponse.success(res, rows, 'Résultats de la recherche manuelle');
  } catch (error) {
    return apiResponse.error(res, error, 'Erreur lors de la recherche manuelle');
  }
};
