const pool = require('../config/db');
const apiResponse = require('../utils/apiResponse');

exports.manualSearch = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return apiResponse.error(res, null, 'Paramètre query requis', 400);
    }

    const likeQuery = `%${query}%`;

    const sql = `
      SELECT p.ID, p.post_title, p.post_excerpt, p.post_type
      FROM wp_posts p
      LEFT JOIN wp_postmeta m ON p.ID = m.post_id
      WHERE p.post_status = 'publish'
        AND p.post_type IN ('randonnee', 'guide')
        AND (
          p.post_title LIKE ?
          OR p.post_excerpt LIKE ?
          OR m.meta_value LIKE ?
        )
      GROUP BY p.ID
      ORDER BY p.post_date DESC
      LIMIT 50
    `;

    const [rows] = await pool.query(sql, [likeQuery, likeQuery, likeQuery]);
    return apiResponse.success(res, rows, 'Résultats de la recherche manuelle');
  } catch (error) {
    console.error('Erreur recherche manuelle :', error);
    return apiResponse.error(res, error, 'Erreur lors de la recherche manuelle');
  }
};
