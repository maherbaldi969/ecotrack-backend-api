const express = require('express');
const router = express.Router();
const userPreferencesController = require('../controllers/userPreferences.controller');

router.get('/api/preferences/:userId', userPreferencesController.getUserPreferences);
router.post('/api/preferences', userPreferencesController.createUserPreferences);
router.put('/api/preferences/:userId', userPreferencesController.updateUserPreferences);

module.exports = router;
