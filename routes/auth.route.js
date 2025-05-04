const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");
const authMiddleware = require('../middleware/auth');
const roleMiddleware = require('../middleware/roleMiddleware');


// POST login
router.post("/login", authController.login);

// POST logout
router.post("/logout", authController.logout);

router.get("/getuser", authController.getAll);

// GET user profile (protected, roles: utilisateur, guide)
router.get('/user', authMiddleware, roleMiddleware(['utilisateur', 'guide']), authController.getUserProfile);


module.exports = router;
