const pool = require('../config/db');

const SupportTicketModel = {
  createTicket: async (ticketData) => {
    const { user_id, subject, message, status } = ticketData;
    const sql = "INSERT INTO ec_support_tickets (user_id, subject, message, status) VALUES (?, ?, ?, ?)";
    const [result] = await pool.query(sql, [user_id, subject, message, status || 'open']);
    return result.insertId;
  },

  replyToTicket: async (ticketId, replyMessage) => {
    // Assuming replies are stored in a separate table or as updates to the message field
    // For simplicity, appending reply to message field (not ideal for production)
    const sqlGet = 'SELECT message FROM ec_support_tickets WHERE id = ?';
    const [rows] = await pool.query(sqlGet, [ticketId]);
    if (rows.length === 0) {
      throw new Error('Ticket not found');
    }
    const updatedMessage = rows[0].message + '\\nReply: ' + replyMessage;
    const sqlUpdate = 'UPDATE ec_support_tickets SET message = ? WHERE id = ?';
    await pool.query(sqlUpdate, [updatedMessage, ticketId]);
    return true;
  },

  closeTicket: async (ticketId) => {
    const sql = 'UPDATE ec_support_tickets SET status = ? WHERE id = ?';
    await pool.query(sql, ['closed', ticketId]);
    return true;
  }
};

module.exports = SupportTicketModel;
