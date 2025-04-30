
const pool = require('../config/db');

const PartnerOffer = {
  createOffer: async (offer) => {
    const { name, category, discount, description } = offer;
    const sql = `
      INSERT INTO ec_partner_offers (name, category, discount, description)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [name, category, discount, description]);
    return result.insertId;
  },

  getAllOffers: async () => {
    const sql = `
      SELECT * FROM ec_partner_offers ORDER BY created_at DESC
    `;
    const [rows] = await pool.query(sql);
    return rows;
  }
};

module.exports = PartnerOffer;
