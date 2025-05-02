const PreferenceProgramme = require('../models/PreferenceProgramme.model');
const apiResponse = require('../utils/apiResponse');

exports.getPreferences = async (req, res) => {
  try {
    const user_id = req.query.user_id;
    if (!user_id) {
      return apiResponse.error(res, null, 'user_id query parameter is required', 400);
    }
    const preferences = await PreferenceProgramme.findByUserId(user_id);
    if (!preferences) {
      return apiResponse.error(res, null, 'Preferences not found', 404);
    }
    return apiResponse.success(res, preferences, 'Preferences retrieved successfully');
  } catch (error) {
    return apiResponse.error(res, error, 'Error retrieving preferences');
  }
};

exports.upsertPreferences = async (req, res) => {
  try {
    const { user_id, duration, budget, categories } = req.body;
    if (!user_id) {
      return apiResponse.error(res, null, 'user_id is required', 400);
    }
    await PreferenceProgramme.upsert({ user_id, duration, budget, categories });
    return apiResponse.success(res, null, 'Preferences created or updated successfully');
  } catch (error) {
    return apiResponse.error(res, error, 'Error creating or updating preferences');
  }
};
