const express = require('express');
const router = express.Router();
const socialSharesController = require('../controllers/socialShares.controller');

// POST /social-shares - create a new social share
router.post('/', socialSharesController.createShare);

// GET /social-shares/:userId - get shares by user
router.get('/:userId', socialSharesController.getSharesByUser);

// GET /social-shares/statistics - get global statistics
router.get('/statistics', socialSharesController.getStatistics);

// DELETE /social-shares/:id - delete a share
router.delete('/:id', socialSharesController.deleteShare);

module.exports = router;
