const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');
const validateRegister = require('../middleware/validateRegister');
const rateLimit = require('express-rate-limit');
// ...existing code...

// Limite à 5 tentatives d'inscription par IP toutes les 15 minutes
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: {
    error: 'Trop de tentatives d’inscription. Réessayez plus tard.'
  }
});

// GET /users/:userId - Get user info by userId
router.get('/:userId', usersController.getUserById);

// POST /users/register - Register a new user
router.post('/register', registerLimiter, validateRegister, usersController.register);

module.exports = router;
