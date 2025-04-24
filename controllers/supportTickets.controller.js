const SupportTicketModel = require('../models/SupportTicket.model');
const apiResponse = require('../utils/apiResponse');

exports.ouvrirTicket = async (req, res) => {
  try {
    const { user_id, subject, message } = req.body;
    if (!user_id || !subject || !message) {
      return apiResponse.error(res, null, 'Missing required fields');
    }
    const ticketId = await SupportTicketModel.createTicket({ user_id, subject, message, status: 'open' });
    return apiResponse.success(res, { ticketId }, 'Ticket created successfully');
  } catch (error) {
    return apiResponse.error(res, error, 'Failed to create ticket');
  }
};

exports.repondreTicket = async (req, res) => {
  try {
    const ticketId = req.params.ticket_id;
    const { reply } = req.body;
    if (!reply) {
      return apiResponse.error(res, null, 'Reply message is required');
    }
    await SupportTicketModel.replyToTicket(ticketId, reply);
    return apiResponse.success(res, null, 'Reply added successfully');
  } catch (error) {
    return apiResponse.error(res, error, 'Failed to add reply');
  }
};

exports.fermerTicket = async (req, res) => {
  try {
    const ticketId = req.params.ticket_id;
    await SupportTicketModel.closeTicket(ticketId);
    return apiResponse.success(res, null, 'Ticket closed successfully');
  } catch (error) {
    return apiResponse.error(res, error, 'Failed to close ticket');
  }
};
