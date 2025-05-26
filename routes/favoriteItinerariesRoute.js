const express = require('express');
const router = express.Router();
const favoriteItinerariesController = require('../controllers/favoriteItinerariesController.js');

// Ajouter un favori
router.post('/ec_favorite_itineraries', favoriteItinerariesController.addFavorite);

// Récupérer les favoris d'un utilisateur
router.get('/ec_favorite_itineraries/:user_id', favoriteItinerariesController.getFavoritesByUser);

module.exports = router;