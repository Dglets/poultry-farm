const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reportsController');

router.get('/batch/:batchId', ctrl.getBatchReport);

module.exports = router;
