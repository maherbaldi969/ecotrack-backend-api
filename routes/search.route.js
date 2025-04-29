const express = require('express');
const router = express.Router();

// Importation du contrôleur
const searchController = require('../controllers/search.controller');

// Route pour la recherche manuelle
// URL complète : /api/search/manual
router.get('/manual', searchController.manualSearch);

module.exports = router;
