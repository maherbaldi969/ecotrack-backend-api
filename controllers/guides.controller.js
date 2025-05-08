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

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

exports.getTourGuidesWithNames = async (req, res) => {
  const maxRetries = 3;
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      const tourGuides = await User.getTourGuidesWithNames();
      return apiResponse.success(res, tourGuides, 'List of tour guides with names retrieved successfully');
    } catch (error) {
      if (error.code === 'ECONNRESET') {
        attempt++;
        console.warn(`ECONNRESET error detected, retrying query... Attempt ${attempt} of ${maxRetries}`);
        if (attempt === maxRetries) {
          console.error('Max retries reached. Failed to retrieve tour guides with names.');
          return apiResponse.error(res, error, 'Failed to retrieve tour guides with names after multiple attempts');
        }
        await delay(1000); // wait 1 second before retrying
      } else {
        console.error('Error fetching tour guides with names:', error);
        return apiResponse.error(res, error, 'Failed to retrieve tour guides with names');
      }
    }
  }
};
