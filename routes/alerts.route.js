const express = require('express');
const router = express.Router();
const alertsController = require('../controllers/alerts.controller');

// Get all alerts for a user
router.get('/:userId', alertsController.getAlertsByUser);

// Create a new alert
router.post('/', alertsController.createAlert);

// Update alert status
router.put('/:id', alertsController.updateAlertStatus);

// Delete an alert
router.delete('/:id', alertsController.deleteAlert);

module.exports = router;
