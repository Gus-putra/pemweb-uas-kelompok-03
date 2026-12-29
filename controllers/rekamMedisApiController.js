const db = require('../config/database');
const RekamMedis = require('../models/rekamMedisModel');

const rekamMedisApiController = {
    // GET /api/rekam-medis?q=...
    getAll: async (req, res) => {
        try {
            const q = (req.query.q || '').trim();
            let query = `
                SELECT rekam_medis.*, pasien.nama AS nama_pasien, dokter.nama_dokter, pendaftaran.tanggal_daftar
                FROM rekam_medis
                JOIN pendaftaran ON rekam_medis.pendaftaran_id = pendaftaran.id
                JOIN pasien ON pendaftaran.pasien_id = pasien.id
                JOIN dokter ON pendaftaran.dokter_id = dokter.id
            `;
            const params = [];

            if (q) {
                query += ` WHERE pasien.nama LIKE ? OR dokter.nama_dokter LIKE ? OR rekam_medis.diagnosa LIKE ? OR rekam_medis.tindakan LIKE ?`;
                const keyword = `%${q}%`;
                params.push(keyword, keyword, keyword, keyword);
            }

            query += ` ORDER BY rekam_medis.id DESC`;
            const [rows] = await db.query(query, params);

            res.status(200).json({
                sukses: true,
                pesan: 'Data rekam medis berhasil dimuat',
                total: rows.length,
                data: rows
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal memuat data rekam medis.'
            });
        }
    },

    // GET /api/rekam-medis/:id
    getById: async (req, res) => {
        try {
            const data = await RekamMedis.getById(req.params.id);
            if (!data) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data rekam medis tidak ditemukan.'
                });
            }

            res.status(200).json({
                sukses: true,
                pesan: 'Detail rekam medis berhasil dimuat',
                data
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Terjadi kesalahan saat mengambil detail rekam medis.'
            });
        }
    },

    // POST /api/rekam-medis
    create: async (req, res) => {
        try {
            const { pendaftaran_id, diagnosa, tindakan, resep_obat } = req.body;

            if (!pendaftaran_id || !diagnosa?.trim() || !tindakan?.trim()) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Validasi gagal: pendaftaran, diagnosa, dan tindakan wajib diisi.'
                });
            }

            const [result] = await RekamMedis.create({
                pendaftaran_id,
                diagnosa: diagnosa.trim(),
                tindakan: tindakan.trim(),
                resep_obat: resep_obat ? resep_obat.trim() : null
            });

            res.status(201).json({
                sukses: true,
                pesan: 'Rekam medis berhasil ditambahkan.',
                data: {
                    id: result.insertId,
                    pendaftaran_id,
                    diagnosa: diagnosa.trim(),
                    tindakan: tindakan.trim(),
                    resep_obat: resep_obat ? resep_obat.trim() : null
                }
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal menyimpan rekam medis.'
            });
        }
    },

    // PUT /api/rekam-medis/:id
    update: async (req, res) => {
        try {
            const { pendaftaran_id, diagnosa, tindakan, resep_obat } = req.body;

            if (!pendaftaran_id || !diagnosa?.trim() || !tindakan?.trim()) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Validasi gagal: pendaftaran, diagnosa, dan tindakan wajib diisi.'
                });
            }

            const existing = await RekamMedis.getById(req.params.id);
            if (!existing) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data rekam medis tidak ditemukan.'
                });
            }

            await RekamMedis.update(req.params.id, {
                pendaftaran_id,
                diagnosa: diagnosa.trim(),
                tindakan: tindakan.trim(),
                resep_obat: resep_obat ? resep_obat.trim() : null
            });

            res.status(200).json({
                sukses: true,
                pesan: 'Rekam medis berhasil diperbarui.',
                data: {
                    id: Number(req.params.id),
                    pendaftaran_id,
                    diagnosa: diagnosa.trim(),
                    tindakan: tindakan.trim(),
                    resep_obat: resep_obat ? resep_obat.trim() : null
                }
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal memperbarui rekam medis.'
            });
        }
    },

    // DELETE /api/rekam-medis/:id
    delete: async (req, res) => {
        try {
            const [result] = await RekamMedis.delete(req.params.id);
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data rekam medis tidak ditemukan.'
                });
            }

            res.status(200).json({
                sukses: true,
                pesan: 'Rekam medis berhasil dihapus.'
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal menghapus rekam medis.'
            });
        }
    }
};

module.exports = rekamMedisApiController;
