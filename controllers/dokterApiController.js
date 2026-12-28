const Dokter = require('../models/dokterModel');

const dokterApiController = {
    // GET: Mengambil semua data dokter
    index: async (req, res) => {
        try {
            const data = await Dokter.getAll();

            res.status(200).json({
                sukses: true,
                pesan: 'Data dokter berhasil dimuat',
                total: data.length,
                data
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal memuat data dokter'
            });
        }
    },
    // GET: Mengambil detail dokter berdasarkan ID
    show: async (req, res) => {
        try {
            const dokter = await Dokter.getById(req.params.id);

            if (!dokter) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data dokter tidak ditemukan'
                });
            }

            res.status(200).json({
                sukses: true,
                pesan: 'Detail dokter berhasil dimuat',
                data: dokter
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal memuat detail dokter'
            });
        }
    },
    // POST: Menambahkan data dokter
    store: async (req, res) => {
        try {
            const { nama_dokter, spesialisasi, jadwal_praktik, no_telepon } = req.body;

            if (!nama_dokter || !spesialisasi || !jadwal_praktik || !no_telepon) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Semua field wajib diisi'
                });
            }

            const [result] = await Dokter.create(req.body);
            const dokterBaru = await Dokter.getById(result.insertId);

            res.status(201).json({
                sukses: true,
                pesan: 'Data dokter berhasil ditambahkan',
                data: dokterBaru
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal menambahkan data dokter'
            });
        }
    },
    // PUT: Memperbarui data dokter
    update: async (req, res) => {
        try {
            const { nama_dokter, spesialisasi, jadwal_praktik, no_telepon } = req.body;

            if (!nama_dokter || !spesialisasi || !jadwal_praktik || !no_telepon) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Semua field wajib diisi'
                });
            }

            const dokter = await Dokter.getById(req.params.id);

            if (!dokter) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data dokter tidak ditemukan'
                });
            }

            await Dokter.update(req.params.id, req.body);
            const dataTerbaru = await Dokter.getById(req.params.id);

            res.status(200).json({
                sukses: true,
                pesan: 'Data dokter berhasil diperbarui',
                data: dataTerbaru
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal memperbarui data dokter'
            });
        }
    },
    // DELETE: Menghapus data dokter
    delete: async (req, res) => {
        try {
            const dokter = await Dokter.getById(req.params.id);

            if (!dokter) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data dokter tidak ditemukan'
                });
            }

            await Dokter.delete(req.params.id);

            res.status(200).json({
                sukses: true,
                pesan: 'Data dokter berhasil dihapus'
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal menghapus data dokter'
            });
        }
    },
};

module.exports = dokterApiController;