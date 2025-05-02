const pool = require('../config/db');

const UserOfferActivation = {
  activateOffer: async (activation) => {
    const { user_id, offer_id } = activation;
    const sql = `
      INSERT INTO ec_user_offer_activations (user_id, offer_id)
      VALUES (?, ?)
    `;
    const [result] = await pool.query(sql, [user_id, offer_id]);
    return result.insertId;
  },

  updateReview: async (id, review) => {
    const sql = `
      UPDATE ec_user_offer_activations
      SET review = ?
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [review, id]); // Correction : ajout de `id` dans les paramètres
    return result.affectedRows;
  },

  getActivationsByUser: async (userId) => {
    const sql = `
      SELECT ua.*, po.name, po.category, po.discount, po.description
      FROM ec_user_offer_activations ua
      JOIN ec_partner_offers po ON ua.offer_id = po.id
      WHERE ua.user_id = ?
      ORDER BY ua.activated_at DESC
    `;
    const [rows] = await pool.query(sql, [userId]);
    return rows;
  }
};

module.exports = UserOfferActivation;