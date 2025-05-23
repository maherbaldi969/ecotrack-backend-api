const express = require("express");
const router = express.Router();
const resetCtrl = require("../controllers/resetPasswordController");

router.post("/request-reset", resetCtrl.requestReset);
router.post("/verify-reset", resetCtrl.verifyReset);

module.exports = router;
