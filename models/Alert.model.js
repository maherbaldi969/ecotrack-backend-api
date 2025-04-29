const pool = require('../config/db');

const Alert = {
  create: async (alert) => {
    const { title, message, type, status = 'pending', recipient_id } = alert;
    const sql = `
      INSERT INTO ec_alerts (title, message, type, status, recipient_id)
      VALUES (?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [title, message, type, status, recipient_id]);
    return result.insertId;
  },

  findAll: async () => {
    const sql = `SELECT * FROM ec_alerts ORDER BY created_at DESC`;
    const [rows] = await pool.query(sql);
    return rows;
  },

  findById: async (id) => {
    const sql = `SELECT * FROM ec_alerts WHERE id = ?`;
    const [rows] = await pool.query(sql, [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  update: async (id, alert) => {
    const fields = [];
    const values = [];
    if (alert.title !== undefined) {
      fields.push('title = ?');
      values.push(alert.title);
    }
    if (alert.message !== undefined) {
      fields.push('message = ?');
      values.push(alert.message);
    }
    if (alert.type !== undefined) {
      fields.push('type = ?');
      values.push(alert.type);
    }
    if (alert.status !== undefined) {
      fields.push('status = ?');
      values.push(alert.status);
    }
    if (alert.recipient_id !== undefined) {
      fields.push('recipient_id = ?');
      values.push(alert.recipient_id);
    }
    if (fields.length === 0) {
      return 0;
    }
    const sql = `UPDATE ec_alerts SET ${fields.join(', ')} WHERE id = ?`;
    values.push(id);
    const [result] = await pool.query(sql, values);
    return result.affectedRows;
  },

  delete: async (id) => {
    const sql = `DELETE FROM ec_alerts WHERE id = ?`;
    const [result] = await pool.query(sql, [id]);
    return result.affectedRows;
  }
};

module.exports = Alert;
