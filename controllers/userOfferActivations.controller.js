const UserOfferActivation = require('../models/UserOfferActivation.model');
const apiResponse = require('../utils/apiResponse');

exports.activateOffer = async (req, res) => {
  try {
    const activationId = await UserOfferActivation.activateOffer(req.body);
    return apiResponse.success(res, { id: activationId }, 'Offer activated successfully');
  } catch (error) {
    console.error('Error activating offer:', error);
    return apiResponse.error(res, error, 'Failed to activate offer');
  }
};

exports.leaveReview = async (req, res) => {
  const { id } = req.params;
  const { review } = req.body;
  try {
    const affectedRows = await UserOfferActivation.updateReview(id, review);
    if (affectedRows === 0) {
      return apiResponse.error(res, null, 'Activation not found', 404);
    }
    return apiResponse.success(res, null, 'Review updated successfully');
  } catch (error) {
    console.error('Error updating review:', error);
    return apiResponse.error(res, error, 'Failed to update review');
  }
};

exports.getActivationsByUser = async (req, res) => {
  const { userId } = req.params;
  try {
    const activations = await UserOfferActivation.getActivationsByUser(userId);
    return apiResponse.success(res, activations, 'User activations retrieved successfully');
  } catch (error) {
    console.error('Error fetching user activations:', error);
    return apiResponse.error(res, error, 'Failed to retrieve user activations');
  }
};
