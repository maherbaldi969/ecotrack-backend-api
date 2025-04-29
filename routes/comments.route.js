const express = require('express');
const router = express.Router();
const commentsController = require('../controllers/comments.controller');

// POST /comments - post a comment
router.post('/', commentsController.posterCommentaire);

// PUT /comments/:id/moderate - moderate a comment
router.put('/:id/moderate', commentsController.modererCommentaire);

module.exports = router;
