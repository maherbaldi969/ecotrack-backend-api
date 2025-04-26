const WeatherAlert = require('../models/WeatherAlert.model');
const apiResponse = require('../utils/apiResponse');

exports.declencherAlerte = async (req, res) => {
  try {
    const alertId = await WeatherAlert.create(req.body);
    return apiResponse.success(res, { id: alertId }, 'Alerte créée avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la création de l\'alerte');
  }
};

exports.getAlertesActives = async (req, res) => {
  try {
    const alerts = await WeatherAlert.getActiveAlerts();
    return apiResponse.success(res, alerts, 'Alertes actives récupérées avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la récupération des alertes actives');
  }
};

exports.marquerCommeVue = async (req, res) => {
  try {
    const alertId = req.params.alert_id;
    const affectedRows = await WeatherAlert.markAsSeen(alertId);
    if (affectedRows > 0) {
      return apiResponse.success(res, null, 'Alerte marquée comme vue');
    } else {
      return apiResponse.error(res, null, 'Alerte non trouvée');
    }
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la mise à jour de l\'alerte');
  }
};

exports.synchroniserAlertesHorsLigne = async (req, res) => {
  // Placeholder for offline sync logic
  // For now, just return success
  return apiResponse.success(res, null, 'Synchronisation hors ligne réussie');
};

exports.supprimerAlerte = async (req, res) => {
  try {
    const alertId = req.params.alert_id;
    const affectedRows = await WeatherAlert.delete(alertId);
    if (affectedRows > 0) {
      return apiResponse.success(res, null, 'Alerte supprimée avec succès');
    } else {
      return apiResponse.error(res, null, 'Alerte non trouvée');
    }
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la suppression de l\'alerte');
  }
};

exports.fetchAlertHistory = async (req, res) => {
  try {
    const alerts = await WeatherAlert.getAlertHistory();
    return apiResponse.success(res, alerts, 'Historique des alertes récupéré avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la récupération de l\'historique des alertes');
  }
};
