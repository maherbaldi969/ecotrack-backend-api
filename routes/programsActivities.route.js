const express = require('express');
const router = express.Router();
const apiResponse = require('../utils/apiResponse');
const pool = require('../config/db');

const Program = require('../models/Program.model');
const Activity = require('../models/Activity.model');
const ProgramActivity = require('../models/ProgramActivity.model');

// GET /programs?user_id= - list programs by user_id
router.get('/programs', async (req, res) => {
  const user_id = req.query.user_id;
  if (!user_id) {
    return apiResponse.error(res, 'Missing user_id query parameter');
  }
  try {
    const programs = await Program.findByUserId(user_id);
    return apiResponse.success(res, programs);
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// POST /programs - create a new program
router.post('/programs', async (req, res) => {
  const { user_id, name } = req.body;
  if (!user_id || !name) {
    return apiResponse.error(res, 'Missing user_id or name in request body');
  }
  try {
    const newProgram = await Program.create({ user_id, name });
    return apiResponse.success(res, newProgram, 'Program created successfully');
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// GET /programs/:id - get program details with activities
router.get('/programs/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const program = await Program.findByIdWithActivities(id);
    if (!program) {
      return apiResponse.error(res, 'Program not found');
    }
    return apiResponse.success(res, program);
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// GET /activities - list all activities
router.get('/activities', async (req, res) => {
  try {
    const activities = await Activity.findAll();
    return apiResponse.success(res, activities);
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// GET /activities/filter - filter activities by category, duration, budget
router.get('/activities/filter', async (req, res) => {
  try {
    let { categories, duration, budget } = req.query;
    if (!categories) {
      return apiResponse.error(res, 'Missing categories query parameter');
    }
    if (!Array.isArray(categories)) {
      categories = [categories];
    }
    duration = duration ? parseInt(duration) : Number.MAX_SAFE_INTEGER;
    budget = budget ? parseFloat(budget) : Number.MAX_SAFE_INTEGER;

    // Build placeholders for categories
    const placeholders = categories.map(() => '?').join(',');

    const sql = `
      SELECT * FROM ec_activities_programme
      WHERE category IN (${placeholders})
      AND duration <= ?
      AND CAST(REPLACE(price, '€', '') AS DECIMAL(10,2)) <= ?
    `;

    const params = [...categories, duration, budget];
    const [rows] = await pool.execute(sql, params);
    return apiResponse.success(res, rows);
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// POST /activities - add a new activity
router.post('/activities', async (req, res) => {
  const { name, description, duration, price, category } = req.body;
  if (!name) {
    return apiResponse.error(res, 'Missing name in request body');
  }
  try {
    const newActivity = await Activity.create({ name, description, duration, price, category });
    return apiResponse.success(res, newActivity, 'Activity created successfully');
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// POST /programs/:id/activities - add activity to program
router.post('/programs/:id/activities', async (req, res) => {
  const program_id = req.params.id;
  const { activity_id } = req.body;
  if (!activity_id) {
    return apiResponse.error(res, 'Missing activity_id in request body');
  }
  try {
    const result = await ProgramActivity.addActivityToProgram(program_id, activity_id);
    return apiResponse.success(res, result, 'Activity added to program successfully');
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// PUT /programs/:id - update program details
router.put('/programs/:id', async (req, res) => {
  const id = req.params.id;
  const { user_id, ...updateData } = req.body;
  if (!user_id) {
    return apiResponse.error(res, 'Missing user_id in request body');
  }
  if (Object.keys(updateData).length === 0) {
    return apiResponse.error(res, 'No update data provided');
  }
  try {
    const affectedRows = await Program.update(id, user_id, updateData);
    if (affectedRows === 0) {
      return apiResponse.error(res, 'Program not found or no changes made');
    }
    return apiResponse.success(res, null, 'Program updated successfully');
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// DELETE /programs/:id - delete program and associated activities
router.delete('/programs/:id', async (req, res) => {
  const id = req.params.id;
  const user_id = req.body.user_id;
  if (!user_id) {
    return apiResponse.error(res, 'Missing user_id in request body');
  }
  try {
    const affectedRows = await Program.deleteByIdAndUser(id, user_id);
    if (affectedRows === 0) {
      return apiResponse.error(res, 'Program not found or not deleted');
    }
    return apiResponse.success(res, null, 'Program deleted successfully');
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

// DELETE /programs/:id/activities/:activity_id - delete activity from program
router.delete('/programs/:id/activities/:activity_id', async (req, res) => {
  const program_id = req.params.id;
  const activity_id = req.params.activity_id;
  try {
    const affectedRows = await ProgramActivity.removeActivityFromProgram(program_id, activity_id);
    if (affectedRows === 0) {
      return apiResponse.error(res, 'Activity not found in program or not deleted');
    }
    return apiResponse.success(res, null, 'Activity removed from program successfully');
  } catch (err) {
    return apiResponse.error(res, err.message);
  }
});

module.exports = router;
