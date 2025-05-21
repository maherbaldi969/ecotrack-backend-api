const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');

// GET /users/:userId - Get user info by userId
router.get('/:userId', usersController.getUserById);

// POST /users/register - Register a new user
router.post('/register', usersController.register);

module.exports = router;
