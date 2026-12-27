
document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. VALIDASI FORM REAL-TIME DENGAN REGEX
    // ==========================================

    const form = document.querySelector('#formPendaftaran');

    const regexKeluhan = /^[a-zA-Z0-9\s.,!?()'-]{5,500}$/;

    function validasiKeluhan(input) {
        if (!input) return false;

        const pesan = input.parentElement.querySelector('.error-message');
        const nilai = input.value.trim();
        const valid = regexKeluhan.test(nilai);

        if (pesan) {
            if (nilai === '') {
                pesan.textContent = 'Keluhan wajib diisi.';
            } else if (nilai.length < 5) {
                pesan.textContent = 'Keluhan minimal 5 karakter.';
            } else if (nilai.length > 500) {
                pesan.textContent = 'Keluhan maksimal 500 karakter.';
            } else {
                pesan.textContent = 'Gunakan huruf, angka, dan tanda baca yang diperbolehkan.';
            }

            pesan.classList.toggle('d-none', valid);
        }

        input.classList.toggle('is-valid', valid);
        input.classList.toggle('is-invalid', !valid);

        return valid;
    }

    function validasiTanggal(input) {
        if (!input) return true;

        const valid = input.value !== '';

        input.classList.toggle('is-valid', valid);
        input.classList.toggle('is-invalid', !valid);

        return valid;
    }

    if (form) {
        const keluhan = form.querySelector('[name="keluhan"]');
        const tanggal = form.querySelector('[name="tanggal_daftar"]');

        if (keluhan) {
            keluhan.addEventListener('input', () => {
                validasiKeluhan(keluhan);
            });
        }

        if (tanggal) {
            tanggal.addEventListener('change', () => {
                validasiTanggal(tanggal);
            });
        }

        form.addEventListener('submit', (event) => {
            const keluhanValid = validasiKeluhan(keluhan);
            const tanggalValid = validasiTanggal(tanggal);

            if (!keluhanValid || !tanggalValid || !form.checkValidity()) {
                event.preventDefault();
                form.reportValidity();
            }
        });
    }

    // ==========================================
    // 2. LIVE PREVIEW KELUHAN
    // ==========================================

    const inputKeluhan = document.querySelector('#keluhan');
    const previewKeluhan = document.querySelector('#previewKeluhan');

    if (inputKeluhan && previewKeluhan) {
        inputKeluhan.addEventListener('input', () => {
            previewKeluhan.textContent =
                inputKeluhan.value.trim() ||
                'Belum ada keluhan yang dimasukkan.';
        });
    }

    // ==========================================
    // 3. LIVE SEARCH DAN PENGHITUNG DATA
    // ==========================================

    const searchInput = document.querySelector('#searchPendaftaran');
    const tbody = document.querySelector('#tabelPendaftaran');
    const counter = document.querySelector('#jumlahPendaftaran');
    const emptyMessage = document.querySelector('#pesanTidakDitemukan');

    function updateTabel() {
        if (!tbody) return;

        const keyword = searchInput
            ? searchInput.value.toLowerCase().trim()
            : '';

        const rows = tbody.querySelectorAll(
            'tr[data-row="pendaftaran"]'
        );

        let jumlahTampil = 0;

        rows.forEach(row => {
            const cocok = row.textContent
                .toLowerCase()
                .includes(keyword);

            row.hidden = !cocok;

            if (cocok) jumlahTampil++;
        });

        if (counter) {
            counter.textContent = jumlahTampil;
        }

        if (emptyMessage) {
            emptyMessage.classList.toggle(
                'd-none',
                jumlahTampil !== 0
            );
        }
    }

    if (searchInput) {
        searchInput.addEventListener('input', updateTabel);
    }

    updateTabel();

    // ==========================================
    // 4. EVENT DELEGATION DAN CUSTOM MODAL
    // ==========================================

    const modal = document.querySelector('#customModal');
    const modalPesan = document.querySelector('#modalPesan');
    const tombolKonfirmasi =
        document.querySelector('#modalKonfirmasi');
    const tombolBatal = document.querySelector('#modalBatal');

    let formYangAkanDihapus = null;

    function tutupModal() {
        if (!modal) return;

        modal.classList.add('d-none');
        formYangAkanDihapus = null;
    }

    if (tbody) {
        tbody.addEventListener('click', (event) => {

            const tombol = event.target.closest(
                '[data-action="hapus"]'
            );

            if (!tombol) return;

            const formHapus = tombol.closest('form');

            if (!formHapus || !modal) return;

            formYangAkanDihapus = formHapus;

            if (modalPesan) {
                modalPesan.textContent =
                    'Apakah kamu yakin ingin menghapus data pendaftaran ini?';
            }

            modal.classList.remove('d-none');
        });
    }

    if (tombolKonfirmasi) {
        tombolKonfirmasi.addEventListener('click', () => {
            if (formYangAkanDihapus) {
                formYangAkanDihapus.submit();
            }
        });
    }

    if (tombolBatal) {
        tombolBatal.addEventListener('click', tutupModal);
    }

    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                tutupModal();
            }
        });
    }

});
