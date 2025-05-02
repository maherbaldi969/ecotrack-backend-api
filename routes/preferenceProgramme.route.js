const express = require('express');
const router = express.Router();
const preferenceProgrammeController = require('../controllers/preferenceProgramme.controller');

// GET /preferences?user_id= - get user preferences
router.get('/preferences', preferenceProgrammeController.getPreferences);

// POST /preferences - create or update user preferences
router.post('/preferences', preferenceProgrammeController.upsertPreferences);

module.exports = router;
