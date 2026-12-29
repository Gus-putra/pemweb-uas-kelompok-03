const Obat = require('../models/obatModel');

const validasiPayloadObat = (body) => {
    const { nama_obat, kategori, stok, harga_satuan, tanggal_kedaluwarsa } = body || {};

    if (!nama_obat || typeof nama_obat !== 'string' || nama_obat.trim().length < 3) {
        return 'Validasi gagal: nama obat wajib diisi (minimal 3 karakter).';
    }
    if (!kategori || typeof kategori !== 'string' || kategori.trim().length < 3) {
        return 'Validasi gagal: kategori wajib diisi (minimal 3 karakter).';
    }
    if (stok === undefined || stok === '' || Number.isNaN(Number(stok)) || Number(stok) < 0 || !Number.isInteger(Number(stok))) {
        return 'Validasi gagal: stok harus berupa angka bulat non-negatif.';
    }
    if (harga_satuan === undefined || harga_satuan === '' || Number.isNaN(Number(harga_satuan)) || Number(harga_satuan) <= 0) {
        return 'Validasi gagal: harga satuan harus lebih besar dari 0.';
    }
    if (!tanggal_kedaluwarsa || !/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(tanggal_kedaluwarsa))) {
        return 'Validasi gagal: tanggal kedaluwarsa harus berformat YYYY-MM-DD.';
    }
    return null;
};

const obatApiController = {
    // GET /api/obat?q=
    index: async (req, res) => {
        try {
            const keyword = req.query.q || '';
            const rows = await Obat.getAll(keyword);
            return res.status(200).json({
                sukses: true,
                pesan: 'Data obat berhasil dimuat.',
                total: rows.length,
                data: rows
            });
        } catch (err) {
            console.error('[API GET /api/obat]', err);
            return res.status(500).json({
                sukses: false,
                pesan: 'Terjadi kesalahan pada server saat memuat data obat.'
            });
        }
    },

    // GET /api/obat/:id
    show: async (req, res) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({ sukses: false, pesan: 'ID obat tidak valid.' });
            }

            const obat = await Obat.getById(id);
            if (!obat) {
                return res.status(404).json({ sukses: false, pesan: 'Data obat tidak ditemukan.' });
            }

            return res.status(200).json({
                sukses: true,
                pesan: 'Detail obat berhasil dimuat.',
                data: obat
            });
        } catch (err) {
            console.error('[API GET /api/obat/:id]', err);
            return res.status(500).json({
                sukses: false,
                pesan: 'Terjadi kesalahan pada server saat mengambil detail obat.'
            });
        }
    },

    // POST /api/obat
    store: async (req, res) => {
        try {
            const pesanError = validasiPayloadObat(req.body);
            if (pesanError) {
                return res.status(400).json({ sukses: false, pesan: pesanError });
            }

            const payload = {
                nama_obat: req.body.nama_obat.trim(),
                kategori: req.body.kategori.trim(),
                stok: Number(req.body.stok),
                harga_satuan: Number(req.body.harga_satuan),
                tanggal_kedaluwarsa: req.body.tanggal_kedaluwarsa
            };

            const result = await Obat.create(payload);
            const dataBaru = await Obat.getById(result.insertId);

            return res.status(201).json({
                sukses: true,
                pesan: 'Data obat berhasil ditambahkan.',
                insertId: result.insertId,
                data: dataBaru
            });
        } catch (err) {
            console.error('[API POST /api/obat]', err);
            return res.status(500).json({
                sukses: false,
                pesan: 'Gagal menyimpan data obat ke server.'
            });
        }
    },

    // PUT /api/obat/:id
    update: async (req, res) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({ sukses: false, pesan: 'ID obat tidak valid.' });
            }

            const pesanError = validasiPayloadObat(req.body);
            if (pesanError) {
                return res.status(400).json({ sukses: false, pesan: pesanError });
            }

            const existing = await Obat.getById(id);
            if (!existing) {
                return res.status(404).json({ sukses: false, pesan: 'Data obat tidak ditemukan.' });
            }

            const payload = {
                nama_obat: req.body.nama_obat.trim(),
                kategori: req.body.kategori.trim(),
                stok: Number(req.body.stok),
                harga_satuan: Number(req.body.harga_satuan),
                tanggal_kedaluwarsa: req.body.tanggal_kedaluwarsa
            };

            await Obat.update(id, payload);
            const dataTerbaru = await Obat.getById(id);

            return res.status(200).json({
                sukses: true,
                pesan: 'Data obat berhasil diperbarui.',
                data: dataTerbaru
            });
        } catch (err) {
            console.error('[API PUT /api/obat/:id]', err);
            return res.status(500).json({
                sukses: false,
                pesan: 'Gagal memperbarui data obat di server.'
            });
        }
    },

    // DELETE /api/obat/:id
    destroy: async (req, res) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({ sukses: false, pesan: 'ID obat tidak valid.' });
            }

            const result = await Obat.delete(id);
            if (result.affectedRows === 0) {
                return res.status(404).json({ sukses: false, pesan: 'Data obat tidak ditemukan.' });
            }

            return res.status(200).json({
                sukses: true,
                pesan: 'Data obat berhasil dihapus.'
            });
        } catch (err) {
            console.error('[API DELETE /api/obat/:id]', err);
            return res.status(500).json({
                sukses: false,
                pesan: 'Gagal menghapus data obat di server.'
            });
        }
    }
};

module.exports = obatApiController;