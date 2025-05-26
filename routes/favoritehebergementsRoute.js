const express = require('express');
const router = express.Router();
const favoriteHebergementsController = require('../controllers/favoritehebergementController.js');

// Ajouter un hébergement en favori
router.post('/ec_favorite_hebergements', favoriteHebergementsController.addFavorite);

// Récupérer les hébergements favoris d'un utilisateur
router.get('/ec_favorite_hebergements/:user_id', favoriteHebergementsController.getFavoritesByUser);

// Supprimer un hébergement des favoris
router.delete('/ec_favorite_hebergements/:user_id/:hebergement_id', favoriteHebergementsController.removeFavorite);

// Vérifier si un hébergement est en favori
router.get('/ec_favorite_hebergements/check/:user_id/:hebergement_id', favoriteHebergementsController.checkFavorite);

module.exports = router;