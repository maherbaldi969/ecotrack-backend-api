const PartnerOffer = require('../models/PartnerOffer.model');
const apiResponse = require('../utils/apiResponse');

exports.addPartnerOffer = async (req, res) => {
  try {
    const offerId = await PartnerOffer.createOffer(req.body);
    return apiResponse.success(res, { id: offerId }, 'Partner offer added successfully');
  } catch (error) {
    console.error('Error adding partner offer:', error);
    return apiResponse.error(res, error, 'Failed to add partner offer');
  }
};

exports.getAllPartnerOffers = async (req, res) => {
  try {
    const offers = await PartnerOffer.getAllOffers();
    return apiResponse.success(res, offers, 'Partner offers retrieved successfully');
  } catch (error) {
    console.error('Error fetching partner offers:', error);
    return apiResponse.error(res, error, 'Failed to retrieve partner offers');
  }
};
