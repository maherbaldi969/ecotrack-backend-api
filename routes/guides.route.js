const express = require('express');
const router = express.Router();
const guidesController = require('../controllers/guides.controller');

// GET all guides
router.get('/', guidesController.getAllGuides);

// GET tour guides with names
router.get('/tour-guides', guidesController.getTourGuidesWithNames);

module.exports = router;
