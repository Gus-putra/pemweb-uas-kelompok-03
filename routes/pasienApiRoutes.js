const express = require('express');
const router = express.Router();
const pasienApiController = require('../controllers/pasienApiController');

// REST API Pasien
router.get('/', pasienApiController.index);
router.get('/:id', pasienApiController.show);
router.post('/', pasienApiController.store);
router.put('/:id', pasienApiController.update);
router.delete('/:id', pasienApiController.delete);

module.exports = router;
