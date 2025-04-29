const express = require('express');
const router = express.Router();
const alertsController = require('../controllers/alerts.controller');

// Create a new alert
router.post('/alerts', alertsController.createAlert);

// Get all alerts
router.get('/alerts', alertsController.getAllAlerts);

// Get a specific alert by id
router.get('/alerts/:id', alertsController.getAlertById);

// Update an alert by id
router.put('/alerts/:id', alertsController.updateAlert);

// Delete an alert by id
router.delete('/alerts/:id', alertsController.deleteAlert);

module.exports = router;
