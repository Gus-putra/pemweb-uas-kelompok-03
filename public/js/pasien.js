
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('formPasien');

    if (!form) return;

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
                return tampilkanValidasi(
                    input,
                    pola.nik.test(value),
                    'NIK harus terdiri dari tepat 16 digit angka.'
                );

            case 'nama':
                return tampilkanValidasi(
                    input,
                    pola.nama.test(value),
                    'Nama minimal 3 karakter dan hanya boleh berisi huruf.'
                );

            case 'jenis_kelamin':
                return tampilkanValidasi(
                    input,
                    value !== '',
                    'Silakan pilih jenis kelamin.'
                );

            case 'tanggal_lahir':
                return tampilkanValidasi(
                    input,
                    value !== '' &&
                    value <= new Date().toISOString().split('T')[0],
                    'Tanggal lahir wajib diisi dan tidak boleh di masa depan.'
                );

            case 'alamat':
                return tampilkanValidasi(
                    input,
                    value.length >= 5,
                    'Alamat minimal terdiri dari 5 karakter.'
                );

            case 'no_telepon':
                return tampilkanValidasi(
                    input,
                    pola.telepon.test(value),
                    'Nomor telepon harus terdiri dari 10 sampai 15 digit angka.'
                );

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

    form.addEventListener('submit', event => {
        let semuaValid = true;

        semuaInput.forEach(input => {
            if (!validasi(input)) {
                semuaValid = false;
            }
        });

        if (!semuaValid) {
            event.preventDefault();

            const inputTidakValid = form.querySelector('.is-invalid');

            if (inputTidakValid) {
                inputTidakValid.focus();
            }
        }
    });
});
