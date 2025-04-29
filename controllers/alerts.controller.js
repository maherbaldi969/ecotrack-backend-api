const Alert = require('../models/Alert.model');
const apiResponse = require('../utils/apiResponse');

exports.createAlert = async (req, res) => {
  try {
    const alertId = await Alert.create(req.body);
    return apiResponse.success(res, { id: alertId }, 'Alerte créée avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la création de l\'alerte');
  }
};

exports.getAllAlerts = async (req, res) => {
  try {
    const alerts = await Alert.findAll();
    return apiResponse.success(res, alerts, 'Alertes récupérées avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la récupération des alertes');
  }
};

exports.getAlertById = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return apiResponse.error(res, null, 'Alerte non trouvée', 404);
    }
    return apiResponse.success(res, alert, 'Alerte récupérée avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la récupération de l\'alerte');
  }
};

exports.updateAlert = async (req, res) => {
  try {
    const affectedRows = await Alert.update(req.params.id, req.body);
    if (affectedRows === 0) {
      return apiResponse.error(res, null, 'Alerte non trouvée ou pas de modifications', 404);
    }
    return apiResponse.success(res, null, 'Alerte mise à jour avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la mise à jour de l\'alerte');
  }
};

exports.deleteAlert = async (req, res) => {
  try {
    const affectedRows = await Alert.delete(req.params.id);
    if (affectedRows === 0) {
      return apiResponse.error(res, null, 'Alerte non trouvée', 404);
    }
    return apiResponse.success(res, null, 'Alerte supprimée avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Échec de la suppression de l\'alerte');
  }
};
