const express = require('express');
const router = express.Router();
const rekamMedisApiController = require('../controllers/rekamMedisApiController');

router.get('/', rekamMedisApiController.getAll);
router.get('/:id', rekamMedisApiController.getById);
router.post('/', rekamMedisApiController.create);
router.put('/:id', rekamMedisApiController.update);
router.delete('/:id', rekamMedisApiController.delete);

module.exports = router;
