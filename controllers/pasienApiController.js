const Pasien = require('../models/pasienModel');

function validasiPasien(body) {
    const data = {
        nik: String(body.nik ?? '').trim(),
        nama: String(body.nama ?? '').trim(),
        jenis_kelamin: String(body.jenis_kelamin ?? '').trim(),
        tanggal_lahir: String(body.tanggal_lahir ?? '').trim(),
        alamat: String(body.alamat ?? '').trim(),
        no_telepon: String(body.no_telepon ?? '').trim()
    };

    const errors = {};

    if (!/^[0-9]{16}$/.test(data.nik)) {
        errors.nik = 'NIK harus terdiri dari tepat 16 digit angka.';
    }

    if (!/^[A-Za-z\s'.-]{3,100}$/.test(data.nama)) {
        errors.nama = 'Nama harus 3 sampai 100 karakter dan hanya berisi huruf.';
    }

    if (!['Laki-laki', 'Perempuan'].includes(data.jenis_kelamin)) {
        errors.jenis_kelamin = 'Jenis kelamin tidak valid.';
    }

    const polaTanggal = /^\d{4}-\d{2}-\d{2}$/;
    const tanggal = new Date(`${data.tanggal_lahir}T00:00:00Z`);
    const tanggalValid =
        polaTanggal.test(data.tanggal_lahir) &&
        !Number.isNaN(tanggal.getTime()) &&
        tanggal.toISOString().slice(0, 10) === data.tanggal_lahir;

    const hariIni = new Date().toISOString().slice(0, 10);

    if (!tanggalValid || data.tanggal_lahir > hariIni) {
        errors.tanggal_lahir = 'Tanggal lahir tidak valid atau berada di masa depan.';
    }

    if (data.alamat.length < 5) {
        errors.alamat = 'Alamat minimal terdiri dari 5 karakter.';
    }

    if (!/^[0-9]{10,15}$/.test(data.no_telepon)) {
        errors.no_telepon = 'Nomor telepon harus terdiri dari 10 sampai 15 digit angka.';
    }

    return { data, errors };
}

const pasienApiController = {
    // GET: Mengambil data pasien dan melakukan pencarian
    index: async (req, res) => {
        try {
            let dataPasien = await Pasien.getAll();
            const keyword = String(req.query.q ?? '').trim().toLowerCase();

            if (keyword) {
                dataPasien = dataPasien.filter(pasien =>
                    String(pasien.nik ?? '').toLowerCase().includes(keyword) ||
                    String(pasien.nama ?? '').toLowerCase().includes(keyword) ||
                    String(pasien.no_telepon ?? '').toLowerCase().includes(keyword)
                );
            }

            res.json({
                success: true,
                message: 'Data pasien berhasil diambil',
                data: dataPasien
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                success: false,
                message: 'Terjadi kesalahan pada server'
            });
        }
    },

    // GET: Mengambil pasien berdasarkan ID
    show: async (req, res) => {
        try {
            const pasien = await Pasien.getById(req.params.id);

            if (!pasien) {
                return res.status(404).json({
                    success: false,
                    message: 'Data pasien tidak ditemukan'
                });
            }

            res.json({
                success: true,
                message: 'Data pasien berhasil ditemukan',
                data: pasien
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                success: false,
                message: 'Terjadi kesalahan pada server'
            });
        }
    },

    // POST: Menambahkan pasien
    store: async (req, res) => {
        const { data, errors } = validasiPasien(req.body);

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validasi data pasien gagal.',
                errors
            });
        }

        try {
            const [result] = await Pasien.create(data);
            const pasien = await Pasien.getById(result.insertId);

            res.status(201).json({
                success: true,
                message: 'Data pasien berhasil ditambahkan.',
                data: pasien
            });
        } catch (err) {
            console.error(err);

            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    success: false,
                    message: 'NIK sudah terdaftar.'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Gagal menambahkan data pasien.'
            });
        }
    },

    // PUT: Memperbarui pasien
    update: async (req, res) => {
        try {
            const pasienLama = await Pasien.getById(req.params.id);

            if (!pasienLama) {
                return res.status(404).json({
                    success: false,
                    message: 'Data pasien tidak ditemukan.'
                });
            }

            const { data, errors } = validasiPasien(req.body);

            if (Object.keys(errors).length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Validasi data pasien gagal.',
                    errors
                });
            }

            await Pasien.update(req.params.id, data);
            const pasienBaru = await Pasien.getById(req.params.id);

            res.json({
                success: true,
                message: 'Data pasien berhasil diperbarui.',
                data: pasienBaru
            });
        } catch (err) {
            console.error(err);

            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    success: false,
                    message: 'NIK sudah digunakan pasien lain.'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Gagal memperbarui data pasien.'
            });
        }
    },

    // DELETE: Menghapus pasien
    delete: async (req, res) => {
        try {
            const pasien = await Pasien.getById(req.params.id);

            if (!pasien) {
                return res.status(404).json({
                    success: false,
                    message: 'Data pasien tidak ditemukan.'
                });
            }

            await Pasien.delete(req.params.id);

            res.json({
                success: true,
                message: 'Data pasien berhasil dihapus.'
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                success: false,
                message: 'Gagal menghapus data pasien.'
            });
        }
    }
};

module.exports = pasienApiController;
