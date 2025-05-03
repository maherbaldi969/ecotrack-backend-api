const express = require('express');
const router = express.Router();
const supportTicketsController = require('../controllers/supportTickets.controller');

// POST /api/support/tickets - ouvrirTicket
router.post('/', supportTicketsController.ouvrirTicket);

// POST /api/support/tickets/:ticket_id/reply - repondreTicket
router.post('/:ticket_id/reply', supportTicketsController.repondreTicket);

// POST /api/support/tickets/:ticket_id/close - fermerTicket
router.post('/:ticket_id/close', supportTicketsController.fermerTicket);

// GET /api/support/tickets/:user_id - getUserTickets
router.get('/:user_id', supportTicketsController.getUserTickets);

module.exports = router;
