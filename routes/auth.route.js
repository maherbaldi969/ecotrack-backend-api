const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roleMiddleware');
const rateLimit = require('express-rate-limit');

// Limite à 5 tentatives de connexion par IP toutes les 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: {
    error: 'Trop de tentatives de connexion. Réessayez plus tard.'
  }
});

// POST login
router.post("/login", loginLimiter, authController.login);

// POST logout
router.post("/logout", authController.logout);

router.get("/getuser", authController.getAll);

// GET user profile (protected, roles: utilisateur, guide)
router.get('/user', authMiddleware, roleMiddleware(['utilisateur', 'guide']), authController.getUserProfile);


module.exports = router;
