const express = require('express');
const router = express.Router();
const messagesController = require('../controllers/messages.controller');


// POST create a new message
router.post('/', messagesController.createMessage);

// GET messages between two users
router.get('/between/:senderId/:receiverId', messagesController.getMessages);

// DELETE a message by id
router.delete('/:id', messagesController.deleteMessage);

// PUT update a message by id
router.put('/:id', messagesController.updateMessage);

//Voir les utilisateurs ayant envoyé un message au guide
router.get('/conversations/:guideId', messagesController.getUsersForGuide);






 //les autres api  

// GET all messages
router.get('/', messagesController.getAllMessages);

// GET message by id
router.get('/:id', messagesController.getMessageById);


// GET recent conversations for a user
router.get('/recent/:userId', messagesController.getRecentConversations);

// Récupérer les messages entre un utilisateur et un guide
router.get('/user-guide/:userId/:guideId', messagesController.getMessagesBetweenUserAndGuide);

// Get recent conversations for a guide
router.get('/recent-guide/:guideId', messagesController.getRecentConversationsForGuide);

// Get guides messaged by a user
router.get('/guide/messages/user/:userId', messagesController.getGuidesForUser);

// Get users messaged by a guide
router.get('/guide/messages/recents/:guideId', messagesController.getUsersForGuide);


 // routes/messageRoutes.js
router.get('/last-guide/:userId', messagesController.getLastGuideMessageForUser);

module.exports = router;
