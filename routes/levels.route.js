const express = require('express');
const router = express.Router();
const levelsController = require('../controllers/levels.controller');

// GET /levels - Retrieve all user levels
router.get('/levels', levelsController.getAllLevels);

// GET /users/:user_id/level - Retrieve current level of a user
router.get('/users/:user_id/level', levelsController.getUserLevel);

module.exports = router;
