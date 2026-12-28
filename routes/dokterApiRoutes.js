const express = require('express');
const router = express.Router();
const dokterApiController = require('../controllers/dokterApiController');

router.get('/', dokterApiController.index);
router.get('/:id', dokterApiController.show);
router.post('/', dokterApiController.store);
router.put('/:id', dokterApiController.update);
router.delete('/:id', dokterApiController.delete);

module.exports = router;