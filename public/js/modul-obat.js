document.addEventListener('DOMContentLoaded', () => {
    // =========================================================
    // HELPER: TOAST NOTIFICATION (BERBASIS classList API)
    // =========================================================
    const toastEl = document.querySelector('#toast-obat');
    let toastTimer = null;

    const showToast = (pesan, tipe = 'info') => {
        if (!toastEl) return;
        toastEl.textContent = pesan; // Anti-XSS: wajib textContent
        toastEl.classList.remove('toast-info', 'toast-error');
        toastEl.classList.add(tipe === 'error' ? 'toast-error' : 'toast-info', 'is-visible');

        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('is-visible');
        }, 3000);
    };

    const formatRupiah = (angka) => {
        const num = Number(angka);
        if (Number.isNaN(num)) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(num);
    };

    // =========================================================
    // 1. CUSTOM MODAL & EVENT DELEGATION (views/obat/index.ejs)
    // =========================================================
    const tbodyObat = document.querySelector('#tbody-obat');
    const modalHapus = document.querySelector('#modal-hapus-obat');
    const modalDetail = document.querySelector('#modal-detail-obat');

    const tutupSemuaModal = () => {
        if (modalHapus) modalHapus.classList.remove('is-open');
        if (modalDetail) modalDetail.classList.remove('is-open');
    };

    if (tbodyObat) {
        // Event Delegation: 1 listener di <tbody>, deteksi tombol dengan closest()
        tbodyObat.addEventListener('click', (e) => {
            const btnHapus = e.target.closest('.btn-hapus-obat');
            const btnDetail = e.target.closest('.btn-detail-obat');

            // Aksi Hapus -> Buka Custom Modal Konfirmasi
            if (btnHapus && modalHapus) {
                e.preventDefault();
                const { id, nama } = btnHapus.dataset;

                const namaEl = document.querySelector('#modal-nama-obat');
                const formHapus = document.querySelector('#form-hapus-obat');

                if (namaEl) namaEl.textContent = nama;
                if (formHapus) formHapus.action = `/obat/${id}?_method=DELETE`;

                modalHapus.classList.add('is-open');
                return;
            }

            // Aksi Detail -> Buka Custom Modal Detail
            if (btnDetail && modalDetail) {
                e.preventDefault();
                const { nama, kategori, stok, harga, kadaluarsa } = btnDetail.dataset;

                document.querySelector('#detail-nama').textContent = nama;
                document.querySelector('#detail-kategori').textContent = kategori;
                document.querySelector('#detail-stok').textContent = `${stok} unit`;
                document.querySelector('#detail-harga').textContent = formatRupiah(harga);
                document.querySelector('#detail-kadaluarsa').textContent = kadaluarsa;

                modalDetail.classList.add('is-open');
            }
        });
    }

    // Tutup modal via tombol Batal / Tutup
    document.querySelectorAll('.btn-tutup-modal').forEach((btn) => {
        btn.addEventListener('click', tutupSemuaModal);
    });

    // Tutup modal via klik area luar (backdrop)
    [modalHapus, modalDetail].forEach((modal) => {
        if (!modal) return;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) tutupSemuaModal();
        });
    });

    // Tutup modal via tombol keyboard Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            tutupSemuaModal();
        }
    });

    // =========================================================
    // 2. INTERAKTIVITAS DOM TANPA RELOAD: LIVE SEARCH & COUNTER
    // =========================================================
    const searchInput = document.querySelector('#search-obat');
    const counterEl = document.querySelector('#counter-obat');
    const emptyRow = document.querySelector('#empty-search-row');

    if (searchInput && tbodyObat) {
        const rows = Array.from(tbodyObat.querySelectorAll('tr.row-obat'));

        const updateFilter = () => {
            const keyword = searchInput.value.toLowerCase().trim();
            let jumlahTampil = 0;

            rows.forEach((row) => {
                const teksBaris = row.textContent.toLowerCase();
                const cocok = teksBaris.includes(keyword);
                row.classList.toggle('hidden-row', !cocok);
                if (cocok) jumlahTampil++;
            });

            if (counterEl) {
                counterEl.textContent = `Menampilkan ${jumlahTampil} dari ${rows.length} data obat`;
            }

            if (emptyRow) {
                emptyRow.classList.toggle('hidden-row', jumlahTampil > 0);
            }
        };

        searchInput.addEventListener('input', updateFilter);
    }

    // =========================================================
    // 3. VALIDASI FORM REAL-TIME REGEX + LIVE PREVIEW (create & edit)
    // =========================================================
    const formObat = document.querySelector('#form-obat');

    if (formObat) {
        const rules = {
            nama_obat: {
                regex: /^[a-zA-Z0-9\s.,()\-/]{3,100}$/,
                pesan: 'Nama obat minimal 3 karakter (huruf, angka, atau tanda baca standar).'
            },
            kategori: {
                regex: /^[a-zA-Z\s&\-]{3,50}$/,
                pesan: 'Kategori harus berisi huruf (minimal 3 karakter, contoh: Analgesik).'
            },
            stok: {
                regex: /^(0|[1-9][0-9]{0,5})$/,
                pesan: 'Stok harus berupa angka bulat non-negatif (0 - 999999).'
            },
            harga_satuan: {
                regex: /^[1-9][0-9]*(\.[0-9]{1,2})?$/,
                pesan: 'Harga harus lebih dari 0 (boleh desimal maks. 2 digit, contoh: 15000).'
            },
            tanggal_kedaluwarsa: {
                regex: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
                pesan: 'Pilih tanggal kedaluwarsa yang valid (YYYY-MM-DD).'
            }
        };

        const validasiInput = (input) => {
            const rule = rules[input.name];
            if (!rule) return true;

            const errorEl = document.querySelector(`#error-${input.name}`);
            const nilai = input.value.trim();
            const valid = rule.regex.test(nilai);

            input.classList.toggle('is-valid', valid);
            input.classList.toggle('is-invalid', !valid);

            if (errorEl) {
                errorEl.textContent = valid ? '' : rule.pesan; // Anti-XSS: textContent
            }
            return valid;
        };

        // Update Live Preview DOM tanpa reload
        const updateLivePreview = () => {
            const previewNama = document.querySelector('#preview-nama');
            const previewKategori = document.querySelector('#preview-kategori');
            const previewStok = document.querySelector('#preview-stok');
            const previewHarga = document.querySelector('#preview-harga');
            const previewTgl = document.querySelector('#preview-tgl');

            if (!previewNama) return;

            const namaVal = formObat.elements['nama_obat']?.value.trim() || '-';
            const katVal = formObat.elements['kategori']?.value.trim() || '-';
            const stokVal = formObat.elements['stok']?.value.trim() || '0';
            const hargaVal = formObat.elements['harga_satuan']?.value.trim() || '0';
            const tglVal = formObat.elements['tanggal_kedaluwarsa']?.value.trim() || '-';

            previewNama.textContent = namaVal;
            previewKategori.textContent = katVal;
            previewStok.textContent = `${stokVal} unit`;
            previewHarga.textContent = formatRupiah(hargaVal);
            previewTgl.textContent = tglVal;
        };

        // Pasang event 'input' untuk validasi real-time & live preview
        const semuaInput = formObat.querySelectorAll('input[name]');
        semuaInput.forEach((input) => {
            if (rules[input.name]) {
                input.addEventListener('input', () => {
                    validasiInput(input);
                    updateLivePreview();
                });
            }
        });

        // Inisialisasi preview saat halaman edit/create dibuka
        updateLivePreview();

        // Tahan submit jika ada input yang tidak valid
        formObat.addEventListener('submit', (e) => {
            let semuaValid = true;

            semuaInput.forEach((input) => {
                if (rules[input.name] && !validasiInput(input)) {
                    semuaValid = false;
                }
            });

            if (!semuaValid) {
                e.preventDefault();
                showToast('Periksa kembali isian formulir yang berwarna merah.', 'error');
            }
        });
    }
});