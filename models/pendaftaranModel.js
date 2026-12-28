const db = require('../config/database');

const Pendaftaran = {
    getAll: async () => {
        const [rows] = await db.query(`
            SELECT
                pendaftaran.*,
                pasien.nama AS nama_pasien,
                dokter.nama_dokter AS nama_dokter
            FROM pendaftaran
            LEFT JOIN pasien ON pendaftaran.pasien_id = pasien.id
            LEFT JOIN dokter ON pendaftaran.dokter_id = dokter.id
            ORDER BY pendaftaran.id DESC
        `);
        return rows;
    },

    search: async (keyword) => {
        const searchTerm = `%${keyword}%`;

        const [rows] = await db.query(`
            SELECT
                pendaftaran.*,
                pasien.nama AS nama_pasien,
                dokter.nama_dokter AS nama_dokter
            FROM pendaftaran
            LEFT JOIN pasien ON pendaftaran.pasien_id = pasien.id
            LEFT JOIN dokter ON pendaftaran.dokter_id = dokter.id
            WHERE pasien.nama LIKE ?
               OR dokter.nama_dokter LIKE ?
               OR pendaftaran.keluhan LIKE ?
               OR pendaftaran.status LIKE ?
            ORDER BY pendaftaran.id DESC
        `, [
            searchTerm,
            searchTerm,
            searchTerm,
            searchTerm
        ]);

        return rows;
    },

    getById: async (id) => {
        const [rows] = await db.query(
            'SELECT * FROM pendaftaran WHERE id = ?',
            [id]
        );
        return rows[0];
    },

    create: async (data) => {
        const query = `
            INSERT INTO pendaftaran
            (pasien_id, dokter_id, tanggal_daftar, keluhan, status)
            VALUES (?, ?, ?, ?, ?)
        `;
        return await db.execute(query, [
            data.pasien_id,
            data.dokter_id,
            data.tanggal_daftar,
            data.keluhan,
            data.status
        ]);
    },

    update: async (id, data) => {
        const query = `
            UPDATE pendaftaran
            SET pasien_id = ?, dokter_id = ?, tanggal_daftar = ?,
                keluhan = ?, status = ?
            WHERE id = ?
        `;
        return await db.execute(query, [
            data.pasien_id,
            data.dokter_id,
            data.tanggal_daftar,
            data.keluhan,
            data.status,
            id
        ]);
    },

    delete: async (id) => {
        return await db.execute(
            'DELETE FROM pendaftaran WHERE id = ?',
            [id]
        );
    }
};

module.exports = Pendaftaran;