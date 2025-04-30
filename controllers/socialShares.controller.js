const pool = require('../config/db');
const apiResponse = require('../utils/apiResponse');

exports.createShare = async (req, res) => {
  const { user_id, media_type, platform, file_path, share_status } = req.body;
  try {
    const sql = `
      INSERT INTO wp_social_shares (user_id, media_type, platform, file_path, share_status)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [user_id, media_type, platform, file_path, share_status || 'success']);
    return apiResponse.success(res, { id: result.insertId }, 'Social share recorded successfully');
  } catch (error) {
    console.error('Error creating social share:', error);
    return apiResponse.error(res, error, 'Failed to create social share');
  }
};

exports.getSharesByUser = async (req, res) => {
  const { userId } = req.params;
  try {
    const sql = `
      SELECT * FROM wp_social_shares WHERE user_id = ? ORDER BY created_at DESC
    `;
    const [rows] = await pool.query(sql, [userId]);
    return apiResponse.success(res, rows, 'Social shares retrieved successfully');
  } catch (error) {
    console.error('Error fetching social shares by user:', error);
    return apiResponse.error(res, error, 'Failed to retrieve social shares');
  }
};

exports.getStatistics = async (req, res) => {
  try {
    const sql = `
      SELECT platform, media_type, COUNT(*) AS total
      FROM wp_social_shares
      GROUP BY platform, media_type
    `;
    const [rows] = await pool.query(sql);
    return apiResponse.success(res, rows, 'Social shares statistics retrieved successfully');
  } catch (error) {
    console.error('Error fetching social shares statistics:', error);
    return apiResponse.error(res, error, 'Failed to retrieve social shares statistics');
  }
};

exports.deleteShare = async (req, res) => {
  const { id } = req.params;
  try {
    const sql = `
      DELETE FROM wp_social_shares WHERE id = ?
    `;
    const [result] = await pool.query(sql, [id]);
    if (result.affectedRows === 0) {
      return apiResponse.error(res, null, 'Social share not found', 404);
    }
    return apiResponse.success(res, null, 'Social share deleted successfully');
  } catch (error) {
    console.error('Error deleting social share:', error);
    return apiResponse.error(res, error, 'Failed to delete social share');
  }
};
