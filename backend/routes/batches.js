const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/batchesController');

router.get('/', ctrl.getAll);
router.get('/active', ctrl.getActive);
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.put('/:id/close', ctrl.close);
router.delete('/:id', ctrl.remove);

module.exports = router;
