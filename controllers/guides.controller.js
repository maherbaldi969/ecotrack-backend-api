const User = require('../models/wp/User.model');
const apiResponse = require('../utils/apiResponse');

exports.getAllGuides = async (req, res) => {
  try {
    const guides = await User.getGuides();
    return apiResponse.success(res, guides, 'List of guides retrieved successfully');
  } catch (error) {
    console.error('Error fetching guides:', error);
    return apiResponse.error(res, error, 'Failed to retrieve guides');
  }
};
