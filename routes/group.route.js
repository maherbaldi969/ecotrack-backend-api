const express = require('express');
const router = express.Router();
const groupController = require('../controllers/group.controller');
const messagesController = require('../controllers/messages.controller');

// Routes pour les groupes
router.post('/', groupController.createGroup);
router.get('/guide/:guideId', groupController.getGuideGroups);
router.get('/:groupId/members', groupController.getGroupMembers);
router.post('/:groupId/members', groupController.addMember);
router.delete('/:groupId/members/:userId', groupController.removeMember);
router.delete('/:groupId', groupController.deleteGroup);

// Routes pour les messages de groupe
router.post('/messages', messagesController.sendGroupMessage);
router.get('/:groupId/messages', messagesController.getGroupMessages);
router.get('/user/:userId', messagesController.getUserGroups);

// Nouvelles routes pour modifier et supprimer les messages de groupe
router.put('/messages/:messageId', messagesController.updateGroupMessage);
router.delete('/messages/:messageId/sender/:senderId', messagesController.deleteGroupMessage);

module.exports = router;



