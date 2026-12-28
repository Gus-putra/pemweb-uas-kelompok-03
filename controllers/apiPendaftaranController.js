
const Pendaftaran = require('../models/pendaftaranModel');
const Pasien = require('../models/pasienModel');
const Dokter = require('../models/dokterModel');

// Memeriksa format dan keabsahan tanggal
const tanggalValid = (tanggal) => {
    if (
        typeof tanggal !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)
    ) {
        return false;
    }

    const [tahun, bulan, hari] = tanggal.split('-').map(Number);

    if (tahun < 1 || bulan < 1 || bulan > 12 || hari < 1) {
        return false;
    }

    const jumlahHari = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();

    return hari <= jumlahHari;
};

const apiPendaftaranController = {
    // GET: Mengambil semua data pendaftaran
    index: async (req, res) => {
        try {
            const keyword = typeof req.query.q === 'string'
                ? req.query.q.trim()
                : '';

            const data = keyword
                ? await Pendaftaran.search(keyword)
                : await Pendaftaran.getAll();

            res.status(200).json({
                sukses: true,
                total: data.length,
                data
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal mengambil data pendaftaran'
            });
        }
    },

    // GET: Mengambil satu data pendaftaran
    show: async (req, res) => {
        try {
            const id = req.params.id;

            if (!/^[1-9]\d*$/.test(id)) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'ID pendaftaran tidak valid'
                });
            }

            const data = await Pendaftaran.getById(id);

            if (!data) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data pendaftaran tidak ditemukan'
                });
            }

            res.status(200).json({
                sukses: true,
                data
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal mengambil data pendaftaran'
            });
        }
    },

    // POST: Menambahkan data pendaftaran
    store: async (req, res) => {
        try {
            const { pasien_id, dokter_id, tanggal_daftar, keluhan, status } = req.body;

            if (
                !/^[1-9]\d*$/.test(String(pasien_id)) ||
                !/^[1-9]\d*$/.test(String(dokter_id))
            ) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Pasien dan dokter wajib dipilih'
                });
            }

            const pasien = await Pasien.getById(pasien_id);
            const dokter = await Dokter.getById(dokter_id);

            if (!pasien || !dokter) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Pasien atau dokter tidak ditemukan'
                });
            }

            if (!tanggalValid(tanggal_daftar)) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Tanggal pendaftaran tidak valid'
                });
            }

            if (
                typeof keluhan !== 'string' ||
                !/^[a-zA-Z0-9\s.,!?()'-]{5,500}$/.test(keluhan.trim())
            ) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Keluhan harus 5-500 karakter dan menggunakan format yang valid'
                });
            }

            if (
                typeof status !== 'string' ||
                !['Menunggu', 'Diperiksa', 'Selesai'].includes(status)
            ) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Status pendaftaran tidak valid'
                });
            }

            const dataBaru = {
                pasien_id,
                dokter_id,
                tanggal_daftar,
                keluhan: keluhan.trim(),
                status
            };

            const [result] = await Pendaftaran.create(dataBaru);
            const data = await Pendaftaran.getById(result.insertId);

            res.status(201).json({
                sukses: true,
                pesan: 'Pendaftaran berhasil ditambahkan',
                data
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal menambahkan pendaftaran'
            });
        }
    },

    // PUT: Memperbarui data pendaftaran
    update: async (req, res) => {
        try {
            const id = req.params.id;

            if (!/^[1-9]\d*$/.test(id)) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'ID pendaftaran tidak valid'
                });
            }

            const dataLama = await Pendaftaran.getById(id);

            if (!dataLama) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data pendaftaran tidak ditemukan'
                });
            }

            const { pasien_id, dokter_id, tanggal_daftar, keluhan, status } = req.body;

            if (
                !/^[1-9]\d*$/.test(String(pasien_id)) ||
                !/^[1-9]\d*$/.test(String(dokter_id))
            ) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Pasien dan dokter wajib dipilih'
                });
            }

            const pasien = await Pasien.getById(pasien_id);
            const dokter = await Dokter.getById(dokter_id);

            if (!pasien || !dokter) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Pasien atau dokter tidak ditemukan'
                });
            }

            if (!tanggalValid(tanggal_daftar)) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Tanggal pendaftaran tidak valid'
                });
            }

            if (
                typeof keluhan !== 'string' ||
                !/^[a-zA-Z0-9\s.,!?()'-]{5,500}$/.test(keluhan.trim())
            ) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Keluhan harus 5-500 karakter dan menggunakan format yang valid'
                });
            }

            if (
                typeof status !== 'string' ||
                !['Menunggu', 'Diperiksa', 'Selesai'].includes(status)
            ) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'Status pendaftaran tidak valid'
                });
            }

            await Pendaftaran.update(id, {
                pasien_id,
                dokter_id,
                tanggal_daftar,
                keluhan: keluhan.trim(),
                status
            });

            const data = await Pendaftaran.getById(id);

            res.status(200).json({
                sukses: true,
                pesan: 'Pendaftaran berhasil diperbarui',
                data
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal memperbarui pendaftaran'
            });
        }
    },

    // DELETE: Menghapus data pendaftaran
    delete: async (req, res) => {
        try {
            const id = req.params.id;

            if (!/^[1-9]\d*$/.test(id)) {
                return res.status(400).json({
                    sukses: false,
                    pesan: 'ID pendaftaran tidak valid'
                });
            }

            const data = await Pendaftaran.getById(id);

            if (!data) {
                return res.status(404).json({
                    sukses: false,
                    pesan: 'Data pendaftaran tidak ditemukan'
                });
            }

            await Pendaftaran.delete(id);

            res.status(200).json({
                sukses: true,
                pesan: 'Pendaftaran berhasil dihapus'
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                sukses: false,
                pesan: 'Gagal menghapus pendaftaran'
            });
        }
    }
};

module.exports = apiPendaftaranController;
