const express = require('express');
const router = express.Router();
const searchController = require('../controllers/search.controller');

router.get('/api/search/manual', searchController.manualSearch);

module.exports = router;
