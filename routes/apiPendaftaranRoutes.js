
const express = require('express');
const router = express.Router();

// Memanggil controller API Pendaftaran
const apiPendaftaranController = require('../controllers/apiPendaftaranController');

// GET: Mengambil semua data pendaftaran
router.get('/', apiPendaftaranController.index);

// GET: Mengambil satu data pendaftaran berdasarkan ID
router.get('/:id', apiPendaftaranController.show);

// POST: Menambahkan data pendaftaran
router.post('/', apiPendaftaranController.store);

// PUT: Memperbarui data pendaftaran
router.put('/:id', apiPendaftaranController.update);

// DELETE: Menghapus data pendaftaran
router.delete('/:id', apiPendaftaranController.delete);

module.exports = router;
