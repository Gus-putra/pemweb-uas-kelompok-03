# Aplikasi Manajemen Klinik

## Identitas Proyek
- **Mata Kuliah:** Pemrograman Web
- **Nama Proyek:** Aplikasi Manajemen Klinik
- **Repository:** pemweb-uas-kelompok-03
- **Teknologi:** Node.js, Express.js, EJS, MySQL, JavaScript

## Pembagian Tugas Anggota Kelompok

| No. | Anggota | Modul |
|---|---|---|
| 1 | Gustra | Dokter |
| 2 | Rama | Obat |
| 3 | Pasek | Pasien |
| 4 | Mang Indra | Pendaftaran |
| 5 | Wahmang | Rekam Medis |

## Fitur Aplikasi
- Pengelolaan data dokter.
- Pengelolaan data obat.
- Pengelolaan data pasien.
- Pengelolaan data pendaftaran.
- Pengelolaan data rekam medis.

## REST API – Modul Dokter

Base URL: `/api/dokter`

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/dokter` | Mengambil seluruh data dokter |
| GET | `/api/dokter?q=keyword` | Mencari data dokter berdasarkan keyword |
| GET | `/api/dokter/:id` | Mengambil detail dokter berdasarkan ID |
| POST | `/api/dokter` | Menambahkan data dokter |
| PUT | `/api/dokter/:id` | Memperbarui data dokter |
| DELETE | `/api/dokter/:id` | Menghapus data dokter |

### Format Data Dokter

```json
{
  "nama_dokter": "Dr. Budi",
  "spesialisasi": "Umum",
  "jadwal_praktik": "Senin-Jumat",
  "no_telepon": "081234567890"
}
```

### Format Respons API

Respons API menggunakan format JSON dengan informasi:
- `sukses`: status keberhasilan permintaan.
- `pesan`: keterangan hasil permintaan.
- `data`: data dokter yang dikembalikan.
- `total`: jumlah data dokter pada endpoint daftar.

### Status HTTP
- `200`: Permintaan berhasil.
- `201`: Data berhasil ditambahkan.
- `400`: Format input tidak valid.
- `404`: Data dokter tidak ditemukan.
- `500`: Terjadi kesalahan server.

## Instalasi dan Menjalankan Aplikasi

1. Clone repository:

   ```bash
   git clone https://github.com/Gus-putra/pemweb-uas-kelompok-03.git

2. Masuk ke folder proyek:

   ```bash
   cd pemweb-uas-kelompok-03