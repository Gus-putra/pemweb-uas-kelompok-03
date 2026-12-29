const express = require('express');
const app = express();
const methodOverride = require('method-override');
const path = require('path');
require('dotenv').config();

app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.use(methodOverride('_method'));

// Konfigurasi folder public untuk file CSS, JavaScript, dan gambar
app.use(express.static(path.join(__dirname, 'public')));

const pasienRoutes = require('./routes/pasienRoutes');
app.use('/pasien', pasienRoutes);

const pasienApiRoutes = require('./routes/pasienApiRoutes');
app.use('/api/pasien', pasienApiRoutes);

const dokterRoutes = require('./routes/dokterRoutes');
app.use('/dokter', dokterRoutes);

const dokterApiRoutes = require('./routes/dokterApiRoutes');
app.use('/api/dokter', dokterApiRoutes);

// API Pendaftaran
const apiPendaftaranRoutes = require('./routes/apiPendaftaranRoutes');
app.use('/api/pendaftaran', apiPendaftaranRoutes);

const obatRoutes = require('./routes/obatRoutes');
app.use('/obat', obatRoutes);

const pendaftaranRoutes = require('./routes/pendaftaranRoutes');
app.use('/pendaftaran', pendaftaranRoutes);

const rekamMedisRoutes = require('./routes/rekamMedisRoutes');
app.use('/rekam-medis', rekamMedisRoutes);

const rekamMedisApiRoutes = require('./routes/rekamMedisApiRoutes');
app.use('/api/rekam-medis', rekamMedisApiRoutes);

const obatApiRoutes = require('./routes/obatApiRoutes');
app.use('/api/obat', obatApiRoutes);

app.get('/', (req, res) => {
    res.render('index');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
