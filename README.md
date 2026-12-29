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

## REST API – Modul Obat

Base URL: `/api/obat`

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/obat` | Mengambil seluruh data obat |
| GET | `/api/obat/:id` | Mengambil detail obat berdasarkan ID |
| POST | `/api/obat` | Menambahkan data obat |
| PUT | `/api/obat/:id` | Memperbarui data obat |
| DELETE | `/api/obat/:id` | Menghapus data obat |

### Format Data Obat

```json
{
  "nama_obat": "Paracetamol",
  "kategori": "Analgesik",
  "stok": 100,
  "harga_satuan": 5000,
  "tanggal_kedaluwarsa": "2027-12-31"
}
```

### Format Respons API

Respons API menggunakan format JSON dengan informasi:
- `sukses`: status keberhasilan permintaan.
- `pesan`: keterangan hasil permintaan.
- `data`: data obat yang dikembalikan.
- `total`: jumlah data obat pada endpoint daftar.
- `insertId`: ID data obat yang baru ditambahkan.

### Validasi Data Obat

- Nama obat wajib diisi minimal 3 karakter.
- Kategori wajib diisi minimal 3 karakter.
- Stok harus berupa angka bulat non-negatif.
- Harga satuan harus lebih besar dari 0.
- Tanggal kedaluwarsa harus menggunakan format `YYYY-MM-DD`.

## REST API – Modul Pasien

Base URL: `/api/pasien`

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/pasien` | Mengambil seluruh data pasien |
| GET | `/api/pasien?q=keyword` | Mencari data pasien |
| GET | `/api/pasien/:id` | Mengambil detail pasien berdasarkan ID |
| POST | `/api/pasien` | Menambahkan data pasien |
| PUT | `/api/pasien/:id` | Memperbarui data pasien |
| DELETE | `/api/pasien/:id` | Menghapus data pasien |

### Format Data Pasien

```json
{
  "nik": "5103012804060001",
  "nama": "Andi Saputra",
  "jenis_kelamin": "Laki-laki",
  "tanggal_lahir": "2006-04-28",
  "alamat": "Jl. Raya Denpasar",
  "no_telepon": "081234567890"
}
```

### Format Respons API

Respons API menggunakan format JSON dengan informasi:
- `success`: status keberhasilan permintaan.
- `message`: keterangan hasil permintaan.
- `data`: data pasien yang dikembalikan.
- `errors`: rincian kesalahan validasi jika input tidak valid.

### Validasi Data Pasien

- NIK harus terdiri dari tepat 16 digit angka.
- Nama harus terdiri dari 3 sampai 100 karakter.
- Jenis kelamin harus berupa Laki-laki atau Perempuan.
- Tanggal lahir harus valid dan tidak boleh berada di masa depan.
- Alamat minimal terdiri dari 5 karakter.
- Nomor telepon harus terdiri dari 10 sampai 15 digit angka.
- NIK tidak boleh sama dengan data pasien lain.

## REST API – Modul Pendaftaran

Base URL: `/api/pendaftaran`

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/pendaftaran` | Mengambil seluruh data pendaftaran |
| GET | `/api/pendaftaran?q=keyword` | Mencari data pendaftaran |
| GET | `/api/pendaftaran/:id` | Mengambil detail pendaftaran berdasarkan ID |
| POST | `/api/pendaftaran` | Menambahkan data pendaftaran |
| PUT | `/api/pendaftaran/:id` | Memperbarui data pendaftaran |
| DELETE | `/api/pendaftaran/:id` | Menghapus data pendaftaran |

### Format Data Pendaftaran

```json
{
  "pasien_id": 1,
  "dokter_id": 1,
  "tanggal_daftar": "2026-12-29",
  "keluhan": "Demam dan sakit kepala",
  "status": "Menunggu"
}
```

### Format Respons API

Respons API menggunakan format JSON dengan informasi:
- `sukses`: status keberhasilan permintaan.
- `pesan`: keterangan hasil permintaan.
- `data`: data pendaftaran yang dikembalikan.
- `total`: jumlah data pendaftaran pada endpoint daftar.

### Validasi Data Pendaftaran

- Pasien dan dokter wajib dipilih serta harus terdaftar.
- Tanggal pendaftaran harus valid dengan format `YYYY-MM-DD`.
- Keluhan harus terdiri dari 5 sampai 500 karakter.
- Status hanya boleh berupa `Menunggu`, `Diperiksa`, atau `Selesai`.
- ID pendaftaran harus berupa angka positif.

### Status HTTP

- `200`: Permintaan berhasil.
- `201`: Data pendaftaran berhasil ditambahkan.
- `400`: Input atau ID tidak valid.
- `404`: Data pendaftaran tidak ditemukan.
- `500`: Terjadi kesalahan server.

## REST API – Modul Rekam Medis

Base URL: `/api/rekam-medis`

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/rekam-medis` | Mengambil seluruh data rekam medis |
| GET | `/api/rekam-medis?q=keyword` | Mencari data berdasarkan nama pasien, dokter, diagnosa, atau tindakan |
| GET | `/api/rekam-medis/:id` | Mengambil detail rekam medis berdasarkan ID |
| POST | `/api/rekam-medis` | Menambahkan data rekam medis |
| PUT | `/api/rekam-medis/:id` | Memperbarui data rekam medis |
| DELETE | `/api/rekam-medis/:id` | Menghapus data rekam medis |

### Format Data Rekam Medis

```json
{
  "pendaftaran_id": 1,
  "diagnosa": "Demam",
  "tindakan": "Pemeriksaan umum",
  "resep_obat": "Paracetamol"
}
```

### Format Respons API

Respons API menggunakan format JSON dengan informasi:
- `sukses`: status keberhasilan permintaan.
- `pesan`: keterangan hasil permintaan.
- `data`: data rekam medis yang dikembalikan.
- `total`: jumlah data rekam medis pada endpoint daftar.

### Validasi Data Rekam Medis

- ID pendaftaran (pendaftaran_id) wajib diisi.
- Diagnosa wajib diisi.
- Tindakan wajib diisi.
- Resep obat bersifat opsional.

### Status HTTP

- `200`: Permintaan berhasil.
- `201`: Data rekam medis berhasil ditambahkan.
- `400`: Validasi input gagal.
- `404`: Data rekam medis tidak ditemukan.
- `500`: Terjadi kesalahan server.

## Instalasi dan Menjalankan Aplikasi

1. Clone repository:
   ```bash
   git clone https://github.com/Gus-putra/pemweb-uas-kelompok-03.git
   ```

2. Masuk ke folder proyek:
   ```bash
   cd pemweb-uas-kelompok-03
   ```

3. Buat database:
   - Jalankan XAMPP dan aktifkan MySQL.
   - Buka phpMyAdmin melalui http://localhost/phpmyadmin.
   - Pilih menu Import.
   - Pilih file `database.sql`, lalu klik Import.

4. Konfigurasi database:
   - Pastikan file `.env` tersedia.
   - Sesuaikan DB_HOST, DB_USER, DB_PASSWORD, dan DB_NAME dengan konfigurasi MySQL lokal.
   - Nama database yang digunakan adalah `db_klinik`.

5. Install dependency:
   ```bash
   npm install
   ```

6. Jalankan aplikasi:
   ```bash
   npm start
   ```

7. Untuk mode pengembangan, jalankan:
   ```bash
   npm run dev
   ```

8. Buka aplikasi melalui browser:

   http://localhost:3000

   ## Integrasi Public REST API

Aplikasi ini menggunakan **EMSIFA API Wilayah Indonesia** untuk mengambil data wilayah secara bertingkat pada formulir tambah pasien.

**Dokumentasi API:**  
https://emsifa.github.io/api-wilayah-indonesia/

**Base URL:**
`https://www.emsifa.com/api-wilayah-indonesia/v2`

**Endpoint yang digunakan:**

| Data | Endpoint |
|---|---|
| Provinsi | `/provinces.json` |
| Kabupaten/Kota | `/regencies/{province_id}.json` |
| Kecamatan | `/districts/{regency_id}.json` |
| Desa/Kelurahan | `/villages/{district_id}.json` |

**Cara kerja:**
1. Aplikasi mengambil daftar provinsi dari EMSIFA.
2. Pengguna memilih provinsi untuk menampilkan kabupaten/kota.
3. Pengguna memilih kabupaten/kota untuk menampilkan kecamatan.
4. Pengguna memilih kecamatan untuk menampilkan desa/kelurahan.
5. Pilihan wilayah digabungkan dengan alamat lengkap pasien dan dikirim ke backend melalui Fetch API.

Integrasi dilakukan secara langsung menggunakan JavaScript Fetch API tanpa memerlukan API key.