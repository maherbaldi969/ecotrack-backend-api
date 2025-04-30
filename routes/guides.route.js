const express = require('express');
const router = express.Router();
const guidesController = require('../controllers/guides.controller');

// GET all guides
router.get('/', guidesController.getAllGuides);

module.exports = router;
