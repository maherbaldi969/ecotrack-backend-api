const express = require('express');
const router = express.Router();
const alertsController = require('../controllers/alerts.controller');

// Create a new alert (manual or automatic)
router.post('/api/alertes', alertsController.declencherAlerte);

// Get active alerts (all users, no user filter)
router.get('/api/alertes/actives', alertsController.getAlertesActives);

// Mark an alert as seen by the user
router.patch('/api/alertes/:alert_id/seen', alertsController.marquerCommeVue);

// Synchronize offline cached alerts
router.post('/api/alertes/sync', alertsController.synchroniserAlertesHorsLigne);

// Delete or cancel an alert (admin or automatic)
router.delete('/api/alertes/:alert_id', alertsController.supprimerAlerte);

  // Get alert history
  router.get('/api/alertes/history', alertsController.fetchAlertHistory);

module.exports = router;
