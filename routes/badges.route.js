const express = require('express');
const router = express.Router();
const badgesController = require('../controllers/badges.controller');

// GET /badges - Retrieve all badges
router.get('/badges', badgesController.getAllBadges);

// POST /badges/unlock - Unlock a badge for a user
router.post('/badges/unlock', badgesController.unlockBadge);

// GET /users/:user_id/badges - Retrieve badges unlocked by a user
router.get('/users/:user_id/badges', badgesController.getUserBadges);

module.exports = router;
