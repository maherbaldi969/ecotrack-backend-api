const UserPreference = require('../models/UserPreference.model');
const apiResponse = require('../utils/apiResponse');

exports.getUserPreferences = async (req, res) => {
  try {
    const userId = req.params.userId;
    const preferences = await UserPreference.findByUserId(userId);
    if (!preferences) {
      return apiResponse.error(res, null, 'Préférences utilisateur non trouvées', 404);
    }
    return apiResponse.success(res, preferences, 'Préférences utilisateur récupérées avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Erreur lors de la récupération des préférences utilisateur');
  }
};

exports.createUserPreferences = async (req, res) => {
  try {
    const userId = req.body.user_id;
    if (!userId) {
      return apiResponse.error(res, null, 'user_id est requis', 400);
    }
    const data = req.body;
    const existing = await UserPreference.findByUserId(userId);
    if (existing) {
      return apiResponse.error(res, null, 'Préférences utilisateur existent déjà', 400);
    }
    const insertId = await UserPreference.create(userId, data);
    return apiResponse.success(res, { id: insertId }, 'Préférences utilisateur créées avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Erreur lors de la création des préférences utilisateur');
  }
};

exports.updateUserPreferences = async (req, res) => {
  try {
    const userId = req.params.userId;
    const data = req.body;
    const existing = await UserPreference.findByUserId(userId);
    if (!existing) {
      return apiResponse.error(res, null, 'Préférences utilisateur non trouvées', 404);
    }
    const result = await UserPreference.update(userId, data);
    if (result === 0) {
      return apiResponse.error(res, null, 'Aucune modification effectuée', 400);
    }
    return apiResponse.success(res, null, 'Préférences utilisateur mises à jour avec succès');
  } catch (error) {
    return apiResponse.error(res, error, 'Erreur lors de la mise à jour des préférences utilisateur');
  }
};
