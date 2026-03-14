const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/expensesController');

router.get('/batch/:batchId', ctrl.getByBatch);
router.post('/', ctrl.create);
router.delete('/:id', ctrl.remove);

module.exports = router;
