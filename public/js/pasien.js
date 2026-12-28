document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('formPasien');

    if (!form) return;

    const statusForm = document.getElementById('statusFormPasien');
    const tombolSubmit = form.querySelector('button[type="submit"]');

    const nik = document.getElementById('nik');
    const nama = document.getElementById('nama');
    const jenisKelamin = document.getElementById('jenis_kelamin');
    const tanggalLahir = document.getElementById('tanggal_lahir');
    const alamat = document.getElementById('alamat');
    const telepon = document.getElementById('no_telepon');

    const pola = {
        nik: /^[0-9]{16}$/,
        nama: /^[A-Za-z\s'.-]{3,100}$/,
        telepon: /^[0-9]{10,15}$/
    };

    function tampilkanStatus(pesan, tipe) {
        if (!statusForm) return;

        statusForm.textContent = pesan;
        statusForm.className = `alert alert-${tipe}`;
    }

    function tampilkanValidasi(input, valid, pesan) {
        input.classList.toggle('is-valid', valid);
        input.classList.toggle('is-invalid', !valid);

        const feedback = input.parentElement.querySelector('.invalid-feedback');

        if (feedback) {
            feedback.textContent = valid ? '' : pesan;
        }

        return valid;
    }

    function validasi(input) {
        const value = input.value.trim();

        switch (input.id) {
            case 'nik':
                return tampilkanValidasi(input, pola.nik.test(value),
                    'NIK harus terdiri dari tepat 16 digit angka.');

            case 'nama':
                return tampilkanValidasi(input, pola.nama.test(value),
                    'Nama minimal 3 karakter dan hanya boleh berisi huruf.');

            case 'jenis_kelamin':
                return tampilkanValidasi(input,
                    ['Laki-laki', 'Perempuan'].includes(value),
                    'Silakan pilih jenis kelamin.');

            case 'tanggal_lahir': {
                const hariIni = new Date();
                const tahun = hariIni.getFullYear();
                const bulan = String(hariIni.getMonth() + 1).padStart(2, '0');
                const hari = String(hariIni.getDate()).padStart(2, '0');
                const tanggalMaksimal = `${tahun}-${bulan}-${hari}`;

                return tampilkanValidasi(input,
                    value !== '' && value <= tanggalMaksimal,
                    'Tanggal lahir wajib diisi dan tidak boleh di masa depan.');
            }

            case 'alamat':
                return tampilkanValidasi(input, value.length >= 5,
                    'Alamat minimal terdiri dari 5 karakter.');

            case 'no_telepon':
                return tampilkanValidasi(input, pola.telepon.test(value),
                    'Nomor telepon harus terdiri dari 10 sampai 15 digit angka.');

            default:
                return true;
        }
    }

    const semuaInput = [
        nik,
        nama,
        jenisKelamin,
        tanggalLahir,
        alamat,
        telepon
    ];

    semuaInput.forEach(input => {
        input.addEventListener('input', () => validasi(input));
        input.addEventListener('change', () => validasi(input));
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();

        let semuaValid = true;

        semuaInput.forEach(input => {
            if (!validasi(input)) semuaValid = false;
        });

        if (!semuaValid) {
            const inputTidakValid = form.querySelector('.is-invalid');
            if (inputTidakValid) inputTidakValid.focus();
            return;
        }

        const method = form.dataset.method || 'POST';
        const url = form.action;

        const dataPasien = Object.fromEntries(
            new FormData(form).entries()
        );

        tombolSubmit.disabled = true;
        tampilkanStatus('Sedang menyimpan data pasien...', 'info');

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(dataPasien)
            });

            const hasil = await response.json();

            if (!response.ok || !hasil.success) {
                if (hasil.errors) {
                    Object.entries(hasil.errors).forEach(([field, pesan]) => {
                        const input = form.elements.namedItem(field);

                        if (input) {
                            tampilkanValidasi(input, false, pesan);
                        }
                    });
                }

                throw new Error(
                    hasil.message || 'Gagal menyimpan data pasien.'
                );
            }

            tampilkanStatus(hasil.message, 'success');

            if (method === 'POST') {
                form.reset();

                semuaInput.forEach(input => {
                    input.classList.remove('is-valid', 'is-invalid');

                    const feedback = input.parentElement.querySelector('.invalid-feedback');
                    if (feedback) feedback.textContent = '';
                });
            }

        } catch (error) {
            console.error(error);
            tampilkanStatus(error.message, 'danger');
        } finally {
            tombolSubmit.disabled = false;
        }
    });
});
