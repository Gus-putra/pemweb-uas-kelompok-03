const db = require('../config/database');

const Obat = {
    getAll: async (keyword = '') => {
        if (keyword && keyword.trim() !== '') {
            const term = `%${keyword.trim()}%`;
            const [rows] = await db.query(
                'SELECT * FROM obat WHERE nama_obat LIKE ? OR kategori LIKE ? ORDER BY id DESC',
                [term, term]
            );
            return rows;
        }
        const [rows] = await db.query('SELECT * FROM obat ORDER BY id DESC');
        return rows;
    },

    getById: async (id) => {
        const [rows] = await db.query('SELECT * FROM obat WHERE id = ?', [id]);
        return rows[0];
    },

    create: async (data) => {
        const query = `
            INSERT INTO obat (nama_obat, kategori, stok, harga_satuan, tanggal_kedaluwarsa)
            VALUES (?, ?, ?, ?, ?)
        `;
        const [result] = await db.execute(query, [
            data.nama_obat,
            data.kategori,
            data.stok,
            data.harga_satuan,
            data.tanggal_kedaluwarsa
        ]);
        return result;
    },

    update: async (id, data) => {
        const query = `
            UPDATE obat
            SET nama_obat = ?, kategori = ?, stok = ?, harga_satuan = ?, tanggal_kedaluwarsa = ?
            WHERE id = ?
        `;
        const [result] = await db.execute(query, [
            data.nama_obat,
            data.kategori,
            data.stok,
            data.harga_satuan,
            data.tanggal_kedaluwarsa,
            id
        ]);
        return result;
    },

    delete: async (id) => {
        const [result] = await db.execute('DELETE FROM obat WHERE id = ?', [id]);
        return result;
    }
};

module.exports = Obat;