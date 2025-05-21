const express = require('express');
const router = express.Router();
const redis = require('redis');
const { promisify } = require('util');

// Créer un client Redis
const client = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379
});

// Convertir les méthodes Redis en Promises
const getAsync = promisify(client.get).bind(client);
const setAsync = promisify(client.set).bind(client);

// Route de test pour Redis
router.get('/test', async (req, res) => {
  try {
    // Écrire une valeur dans Redis
    await setAsync('test_key', 'Redis fonctionne!');
    
    // Lire la valeur depuis Redis
    const value = await getAsync('test_key');
    
    res.json({
      success: true,
      message: 'Connexion à Redis réussie',
      value: value
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur de connexion à Redis',
      error: error.message
    });
  }
});

module.exports = router;