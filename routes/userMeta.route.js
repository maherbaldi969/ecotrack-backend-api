const express = require('express');
const router = express.Router();
const userMetaController = require('../controllers/userMeta.controller');

// GET /user-meta/:userId/meta - get meta value by key
router.get('/:userId/meta', userMetaController.getMeta);

// GET /user-meta/:userId/stats - placeholder for user meta stats
router.get('/:userId/stats', userMetaController.getStats);

module.exports = router;
