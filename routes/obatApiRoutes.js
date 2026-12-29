const express = require('express');
const router = express.Router();
const obatApiController = require('../controllers/obatApiController');

router.get('/', obatApiController.index);
router.get('/:id', obatApiController.show);
router.post('/', obatApiController.store);
router.put('/:id', obatApiController.update);
router.delete('/:id', obatApiController.destroy);

module.exports = router;