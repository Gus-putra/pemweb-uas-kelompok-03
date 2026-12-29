document.addEventListener('DOMContentLoaded', () => {
    // =========================================================
    // HELPER: TOAST NOTIFICATION & FORMATTER
    // =========================================================
    const toastEl = document.querySelector('#toast-obat');
    let toastTimer = null;

    const showToast = (pesan, tipe = 'success') => {
        if (!toastEl) return;
        toastEl.textContent = pesan;
        toastEl.classList.remove('toast-info', 'toast-error', 'toast-success');

        const kelasTipe =
            tipe === 'error' ? 'toast-error' :
            tipe === 'info' ? 'toast-info' : 'toast-success';

        toastEl.classList.add(kelasTipe, 'is-visible');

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

    const formatTanggal = (tgl) => {
        if (!tgl) return '-';
        return String(tgl).split('T')[0];
    };

    // =========================================================
    // BAGIAN A: HALAMAN DAFTAR OBAT (index.ejs) - FETCH & 5 UI STATE
    // =========================================================
    const tbodyObat = document.querySelector('#tbody-obat');
    const searchInput = document.querySelector('#search-obat');
    const counterEl = document.querySelector('#counter-obat');
    const stateLoading = document.querySelector('#state-loading');
    const stateError = document.querySelector('#state-error');
    const errorMsgText = document.querySelector('#error-message-text');
    const btnRetry = document.querySelector('#btn-retry-obat');
    const tabelWrapper = document.querySelector('#tabel-wrapper');

    const modalHapus = document.querySelector('#modal-hapus-obat');
    const modalDetail = document.querySelector('#modal-detail-obat');
    const btnKonfirmasiHapus = document.querySelector('#btn-konfirmasi-hapus');

    let idAkanDihapus = null;
    let debounceTimer = null;

    const tutupSemuaModal = () => {
        if (modalHapus) modalHapus.classList.remove('is-open');
        if (modalDetail) modalDetail.classList.remove('is-open');
        idAkanDihapus = null;
    };

    // Manajemen 5 UI State: idle | loading | success | empty | error
    const setUIState = (state, pesanError = '') => {
        if (!stateLoading || !stateError || !tabelWrapper) return;

        stateLoading.classList.toggle('d-none', state !== 'loading');
        stateError.classList.toggle('d-none', state !== 'error');
        stateError.classList.toggle('d-flex', state === 'error');
        tabelWrapper.classList.toggle('d-none', state === 'loading' || state === 'error');

        if (state === 'error' && errorMsgText) {
            errorMsgText.textContent = pesanError || 'Gagal terhubung ke server.';
        }
    };

    // Render baris tabel aman (DocumentFragment + textContent + replaceChildren)
    const renderTabelObat = (daftarObat) => {
        if (!tbodyObat) return;

        if (counterEl) {
            counterEl.textContent = `Menampilkan ${daftarObat.length} data obat`;
        }

        const fragment = document.createDocumentFragment();

        if (daftarObat.length === 0) {
            const trEmpty = document.createElement('tr');
            const tdEmpty = document.createElement('td');
            tdEmpty.colSpan = 7;
            tdEmpty.className = 'text-center py-4 text-muted';
            tdEmpty.textContent = 'Tidak ada data obat yang ditemukan.';
            trEmpty.appendChild(tdEmpty);
            fragment.appendChild(trEmpty);
            tbodyObat.replaceChildren(fragment);
            setUIState('empty');
            return;
        }

        daftarObat.forEach((item, index) => {
            const tr = document.createElement('tr');
            const tglExp = formatTanggal(item.tanggal_kedaluwarsa);

            const tdNo = document.createElement('td');
            tdNo.textContent = String(index + 1);

            const tdNama = document.createElement('td');
            tdNama.className = 'fw-semibold';
            tdNama.textContent = item.nama_obat;

            const tdKategori = document.createElement('td');
            const badge = document.createElement('span');
            badge.className = 'badge bg-info text-dark';
            badge.textContent = item.kategori;
            tdKategori.appendChild(badge);

            const tdStok = document.createElement('td');
            tdStok.textContent = String(item.stok);

            const tdHarga = document.createElement('td');
            tdHarga.textContent = formatRupiah(item.harga_satuan);

            const tdExp = document.createElement('td');
            tdExp.textContent = tglExp;

            const tdAksi = document.createElement('td');
            tdAksi.className = 'text-center';

            const btnDetail = document.createElement('button');
            btnDetail.type = 'button';
            btnDetail.className = 'btn btn-sm btn-outline-info btn-detail-obat me-1';
            btnDetail.textContent = 'Detail';
            btnDetail.dataset.nama = item.nama_obat;
            btnDetail.dataset.kategori = item.kategori;
            btnDetail.dataset.stok = String(item.stok);
            btnDetail.dataset.harga = String(item.harga_satuan);
            btnDetail.dataset.kadaluarsa = tglExp;

            const linkEdit = document.createElement('a');
            linkEdit.href = `/obat/${item.id}/edit`;
            linkEdit.className = 'btn btn-sm btn-warning me-1';
            linkEdit.textContent = 'Edit';

            const btnHapus = document.createElement('button');
            btnHapus.type = 'button';
            btnHapus.className = 'btn btn-sm btn-danger btn-hapus-obat';
            btnHapus.textContent = 'Hapus';
            btnHapus.dataset.id = String(item.id);
            btnHapus.dataset.nama = item.nama_obat;

            tdAksi.append(btnDetail, linkEdit, btnHapus);
            tr.append(tdNo, tdNama, tdKategori, tdStok, tdHarga, tdExp, tdAksi);
            fragment.appendChild(tr);
        });

        tbodyObat.replaceChildren(fragment);
        setUIState('success');
    };

    // GET /api/obat?q=...
    const muatDaftarObat = async (keyword = '') => {
        if (!tbodyObat) return;
        setUIState('loading');

        try {
            const url = keyword.trim()
                ? `/api/obat?q=${encodeURIComponent(keyword.trim())}`
                : '/api/obat';

            const res = await fetch(url);
            const hasil = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
            }

            renderTabelObat(hasil.data || []);
        } catch (err) {
            setUIState('error', err.message || 'Gagal memuat data. Periksa koneksi server.');
        }
    };

    if (tbodyObat) {
        muatDaftarObat();

        if (btnRetry) {
            btnRetry.addEventListener('click', () => {
                muatDaftarObat(searchInput ? searchInput.value : '');
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    muatDaftarObat(e.target.value);
                }, 300);
            });
        }

        // Event Delegation pada <tbody>
        tbodyObat.addEventListener('click', (e) => {
            const btnHapus = e.target.closest('.btn-hapus-obat');
            const btnDetail = e.target.closest('.btn-detail-obat');

            if (btnHapus && modalHapus) {
                e.preventDefault();
                idAkanDihapus = btnHapus.dataset.id;
                const namaEl = document.querySelector('#modal-nama-obat');
                if (namaEl) namaEl.textContent = btnHapus.dataset.nama;
                modalHapus.classList.add('is-open');
                return;
            }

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

        // DELETE /api/obat/:id (Zero-Reload + Anti Double-Submit)
        if (btnKonfirmasiHapus) {
            btnKonfirmasiHapus.addEventListener('click', async () => {
                if (!idAkanDihapus) return;

                btnKonfirmasiHapus.disabled = true;
                btnKonfirmasiHapus.textContent = 'Menghapus...';

                try {
                    const res = await fetch(`/api/obat/${idAkanDihapus}`, {
                        method: 'DELETE'
                    });
                    const hasil = await res.json().catch(() => ({}));

                    if (!res.ok) {
                        throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
                    }

                    tutupSemuaModal();
                    showToast(hasil.pesan || 'Data obat berhasil dihapus!', 'success');
                    await muatDaftarObat(searchInput ? searchInput.value : '');
                } catch (err) {
                    showToast(err.message || 'Gagal menghapus data obat.', 'error');
                } finally {
                    btnKonfirmasiHapus.disabled = false;
                    btnKonfirmasiHapus.textContent = 'Ya, Hapus';
                }
            });
        }
    }

    // Tutup modal (tombol Batal/Tutup, klik backdrop, dan tombol Escape)
    document.querySelectorAll('.btn-tutup-modal').forEach((btn) => {
        btn.addEventListener('click', tutupSemuaModal);
    });
    [modalHapus, modalDetail].forEach((modal) => {
        if (!modal) return;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) tutupSemuaModal();
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') tutupSemuaModal();
    });

    // =========================================================
    // BAGIAN B: FORM TAMBAH & EDIT (create.ejs & edit.ejs) - FETCH ZERO-RELOAD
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
            const valid = rule.regex.test(input.value.trim());

            input.classList.toggle('is-valid', valid);
            input.classList.toggle('is-invalid', !valid);
            if (errorEl) errorEl.textContent = valid ? '' : rule.pesan;
            return valid;
        };

        const updateLivePreview = () => {
            const previewNama = document.querySelector('#preview-nama');
            if (!previewNama) return;

            previewNama.textContent = formObat.elements['nama_obat']?.value.trim() || '-';
            document.querySelector('#preview-kategori').textContent = formObat.elements['kategori']?.value.trim() || '-';
            document.querySelector('#preview-stok').textContent = `${formObat.elements['stok']?.value.trim() || '0'} unit`;
            document.querySelector('#preview-harga').textContent = formatRupiah(formObat.elements['harga_satuan']?.value.trim() || '0');
            document.querySelector('#preview-tgl').textContent = formObat.elements['tanggal_kedaluwarsa']?.value.trim() || '-';
        };

        const semuaInput = formObat.querySelectorAll('input[name]');
        semuaInput.forEach((input) => {
            if (rules[input.name]) {
                input.addEventListener('input', () => {
                    validasiInput(input);
                    updateLivePreview();
                });
            }
        });
        updateLivePreview();

        // Submit Form via Fetch API (POST /api/obat atau PUT /api/obat/:id)
        formObat.addEventListener('submit', async (e) => {
            e.preventDefault();

            let semuaValid = true;
            semuaInput.forEach((input) => {
                if (rules[input.name] && !validasiInput(input)) {
                    semuaValid = false;
                }
            });

            if (!semuaValid) {
                showToast('Periksa kembali isian formulir yang berwarna merah.', 'error');
                return;
            }

            const btnSubmit = formObat.querySelector('button[type="submit"]');
            const teksAsli = btnSubmit ? btnSubmit.textContent : 'Simpan';
            if (btnSubmit) {
                btnSubmit.disabled = true;
                btnSubmit.textContent = 'Menyimpan...';
            }

            const actionUrl = formObat.getAttribute('action') || '';
            const matchEdit = actionUrl.match(/\/obat\/(\d+)/);
            const isEdit = Boolean(matchEdit);
            const endpoint = isEdit ? `/api/obat/${matchEdit[1]}` : '/api/obat';
            const method = isEdit ? 'PUT' : 'POST';

            const payload = {
                nama_obat: formObat.elements['nama_obat'].value.trim(),
                kategori: formObat.elements['kategori'].value.trim(),
                stok: Number(formObat.elements['stok'].value),
                harga_satuan: Number(formObat.elements['harga_satuan'].value),
                tanggal_kedaluwarsa: formObat.elements['tanggal_kedaluwarsa'].value
            };

            try {
                const res = await fetch(endpoint, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const hasil = await res.json().catch(() => ({}));

                if (!res.ok) {
                    throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
                }

                showToast(hasil.pesan || 'Data obat berhasil disimpan!', 'success');

                if (!isEdit) {
                    formObat.reset();
                    semuaInput.forEach((inp) => inp.classList.remove('is-valid', 'is-invalid'));
                    updateLivePreview();
                }
            } catch (err) {
                showToast(err.message || 'Gagal menyimpan data obat.', 'error');
            } finally {
                if (btnSubmit) {
                    btnSubmit.disabled = false;
                    btnSubmit.textContent = teksAsli;
                }
            }
        });
    }
});