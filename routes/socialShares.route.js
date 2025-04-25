const express = require('express');
const router = express.Router();
const socialSharesController = require('../controllers/socialShares.controller');

router.post('/share', socialSharesController.partagerSurReseau);
router.get('/shares/:userId', socialSharesController.getPartagesUtilisateur);
router.get('/share-link/:postId', socialSharesController.genererLienPartage);

module.exports = router;
