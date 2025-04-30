const express = require('express');
const router = express.Router();
const guidesController = require('../controllers/guides.controller');

// GET all guides
router.get('/', guidesController.getAllGuides);

// POST create a new guide
// Remove or comment out the POST route since createGuide is undefined
// router.post('/', guidesController.createGuide);

module.exports = router;
