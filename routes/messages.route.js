const express = require('express');
const router = express.Router();
const messagesController = require('../controllers/messages.controller');

// GET all messages
router.get('/', messagesController.getAllMessages);

// GET message by id
router.get('/:id', messagesController.getMessageById);

// GET messages between two users
router.get('/between/:senderId/:receiverId', messagesController.getMessages);

// GET recent conversations for a user
router.get('/recent/:userId', messagesController.getRecentConversations);

// POST create a new message
router.post('/', messagesController.createMessage);

// DELETE a message by id
router.delete('/:id', messagesController.deleteMessage);

// PUT update a message by id
router.put('/:id', messagesController.updateMessage);

// Récupérer les messages entre un utilisateur et un guide
router.get('/user-guide/:userId/:guideId', messagesController.getMessagesBetweenUserAndGuide);

module.exports = router;
