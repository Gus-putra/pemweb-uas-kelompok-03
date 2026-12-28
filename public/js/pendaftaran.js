
document.addEventListener('DOMContentLoaded', () => {

    const API_URL = '/api/pendaftaran';

    // ==========================================
    // 1. VALIDASI FORM DAN REGEX
    // ==========================================

    const form = document.querySelector('#formPendaftaran');
    const regexKeluhan = /^[a-zA-Z0-9\s.,!?()'-]{5,500}$/;

    function validasiKeluhan(input) {
        if (!input) return true;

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

    const inputKeluhan = document.querySelector('#keluhan');
    const previewKeluhan = document.querySelector('#previewKeluhan');

    if (inputKeluhan) {
        inputKeluhan.addEventListener('input', () => {
            validasiKeluhan(inputKeluhan);

            if (previewKeluhan) {
                previewKeluhan.textContent =
                    inputKeluhan.value.trim() ||
                    'Belum ada keluhan yang dimasukkan.';
            }
        });
    }

    if (form) {
        const tanggal = form.querySelector('[name="tanggal_daftar"]');

        if (tanggal) {
            tanggal.addEventListener('change', () => {
                validasiTanggal(tanggal);
            });
        }
    }

    // ==========================================
    // 2. STATUS IDLE, LOADING, SUCCESS, EMPTY, ERROR
    // ==========================================

    const statusIdle = document.querySelector('#statusIdle');
    const statusLoading = document.querySelector('#statusLoading');
    const statusSuccess = document.querySelector('#statusSuccess');
    const statusEmpty = document.querySelector('#statusEmpty');
    const statusError = document.querySelector('#statusError');
    const pesanError = document.querySelector('#pesanError');
    const tombolRetry = document.querySelector('#tombolRetry');

    function tampilkanStatus(status, pesan = '') {
        if (statusIdle) {
            statusIdle.classList.toggle('d-none', status !== 'idle');
        }

        if (statusLoading) {
            statusLoading.classList.toggle('d-none', status !== 'loading');
        }

        if (statusSuccess) {
            statusSuccess.classList.toggle('d-none', status !== 'success');
        }

        if (statusEmpty) {
            statusEmpty.classList.toggle('d-none', status !== 'empty');
        }

        if (statusError) {
            statusError.classList.toggle('d-none', status !== 'error');
        }

        if (pesanError) {
            pesanError.textContent =
                pesan || 'Gagal mengambil data pendaftaran.';
        }
    }

    // ==========================================
    // 3. GET DATA PENDAFTARAN DENGAN FETCH
    // ==========================================

    const tbody = document.querySelector('#tabelPendaftaran');
    const counter = document.querySelector('#jumlahPendaftaran');
    const searchInput = document.querySelector('#searchPendaftaran');
    const emptyMessage = document.querySelector('#pesanTidakDitemukan');

    let seluruhData = [];

    function formatTanggal(tanggal) {
        if (!tanggal) return '-';

        return String(tanggal).slice(0, 10);
    }

    function buatCell(nilai) {
        const td = document.createElement('td');
        td.textContent = nilai ?? '-';
        return td;
    }

    function tampilkanTabel(data) {
        if (!tbody) return;

        tbody.replaceChildren();

        const keyword = searchInput
            ? searchInput.value.toLowerCase().trim()
            : '';

        const dataFilter = data.filter(item => {
            const teks = [
                item.id,
                item.nama_pasien,
                item.nama_dokter,
                formatTanggal(item.tanggal_daftar),
                item.keluhan,
                item.status
            ].join(' ').toLowerCase();

            return teks.includes(keyword);
        });

        if (counter) {
            counter.textContent = dataFilter.length;
        }

        if (dataFilter.length === 0) {
            if (emptyMessage) {
                emptyMessage.classList.remove('d-none');
                tbody.appendChild(emptyMessage);
            }
            return;
        }

        if (emptyMessage) {
            emptyMessage.classList.add('d-none');
        }

        dataFilter.forEach(item => {
            const tr = document.createElement('tr');
            tr.dataset.row = 'pendaftaran';

            tr.appendChild(buatCell(item.id));
            tr.appendChild(buatCell(item.nama_pasien));
            tr.appendChild(buatCell(item.nama_dokter));
            tr.appendChild(buatCell(formatTanggal(item.tanggal_daftar)));
            tr.appendChild(buatCell(item.keluhan));

            const tdStatus = document.createElement('td');
            const badge = document.createElement('span');

            badge.className = 'badge bg-info text-dark';
            badge.textContent = item.status;

            tdStatus.appendChild(badge);
            tr.appendChild(tdStatus);

            const tdAksi = document.createElement('td');

            const tombolEdit = document.createElement('a');
            tombolEdit.href = `/pendaftaran/${encodeURIComponent(item.id)}/edit`;
            tombolEdit.className = 'btn btn-warning btn-sm me-1';
            tombolEdit.textContent = 'Edit';

            const tombolHapus = document.createElement('button');
            tombolHapus.type = 'button';
            tombolHapus.className = 'btn btn-danger btn-sm';
            tombolHapus.textContent = 'Hapus';
            tombolHapus.dataset.action = 'hapus';
            tombolHapus.dataset.id = item.id;

            tdAksi.append(tombolEdit, tombolHapus);
            tr.appendChild(tdAksi);

            tbody.appendChild(tr);
        });
    }

    async function ambilDataPendaftaran() {
        if (!tbody) return;

        tampilkanStatus('loading');

        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error('Gagal mengambil data dari server.');
            }

            const hasil = await response.json();

            if (!hasil.sukses) {
                throw new Error(hasil.pesan || 'Gagal mengambil data.');
            }

            seluruhData = hasil.data || [];

            tampilkanTabel(seluruhData);

            if (seluruhData.length === 0) {
                tampilkanStatus('empty');
            } else {
                tampilkanStatus('success');
            }

        } catch (error) {
            console.error(error);
            tampilkanStatus('error', error.message);
        }
    }

    if (tbody) {
        tampilkanStatus('idle');
        ambilDataPendaftaran();
    }

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            tampilkanTabel(seluruhData);
        });
    }

    if (tombolRetry) {
        tombolRetry.addEventListener('click', ambilDataPendaftaran);
    }

    // ==========================================
    // 4. POST DAN PUT DENGAN FETCH
    // ==========================================

    if (form) {
        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            const keluhan = form.querySelector('[name="keluhan"]');
            const tanggal = form.querySelector('[name="tanggal_daftar"]');

            const keluhanValid = validasiKeluhan(keluhan);
            const tanggalValid = validasiTanggal(tanggal);

            if (!keluhanValid || !tanggalValid || !form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const formData = new FormData(form);

            const data = {
                pasien_id: formData.get('pasien_id'),
                dokter_id: formData.get('dokter_id'),
                tanggal_daftar: formData.get('tanggal_daftar'),
                keluhan: formData.get('keluhan').trim(),
                status: formData.get('status')
            };

            const action = form.getAttribute('action');
            const idEdit = action.match(/\/pendaftaran\/(\d+)/);

            const isEdit = Boolean(idEdit);
            const url = isEdit
                ? `${API_URL}/${idEdit[1]}`
                : API_URL;

            const method = isEdit ? 'PUT' : 'POST';

            const tombolSubmit = form.querySelector('[type="submit"]');

            if (tombolSubmit) {
                tombolSubmit.disabled = true;
                tombolSubmit.textContent = 'Menyimpan...';
            }

            try {
                const response = await fetch(url, {
                    method,
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const hasil = await response.json();

                if (!response.ok) {
                    throw new Error(
                        hasil.pesan || 'Gagal menyimpan data.'
                    );
                }

                alert(hasil.pesan || 'Data berhasil disimpan.');

                window.location.href = '/pendaftaran';

            } catch (error) {
                console.error(error);
                alert(error.message);

                if (tombolSubmit) {
                    tombolSubmit.disabled = false;
                    tombolSubmit.textContent = isEdit
                        ? 'Simpan Perubahan'
                        : 'Simpan Pendaftaran';
                }
            }
        });
    }

    // ==========================================
    // 5. DELETE DAN CUSTOM MODAL
    // ==========================================

    const modal = document.querySelector('#customModal');
    const modalPesan = document.querySelector('#modalPesan');
    const tombolKonfirmasi = document.querySelector('#modalKonfirmasi');
    const tombolBatal = document.querySelector('#modalBatal');

    let idYangAkanDihapus = null;

    function tutupModal() {
        if (!modal) return;

        modal.classList.add('d-none');
        idYangAkanDihapus = null;
    }

    if (tbody) {
        tbody.addEventListener('click', event => {
            const tombol = event.target.closest('[data-action="hapus"]');

            if (!tombol || !modal) return;

            idYangAkanDihapus = tombol.dataset.id;

            if (modalPesan) {
                modalPesan.textContent =
                    'Apakah kamu yakin ingin menghapus data pendaftaran ini?';
            }

            modal.classList.remove('d-none');
        });
    }

    if (tombolKonfirmasi) {
        tombolKonfirmasi.addEventListener('click', async () => {
            if (!idYangAkanDihapus) return;

            tombolKonfirmasi.disabled = true;
            tombolKonfirmasi.textContent = 'Menghapus...';

            try {
                const response = await fetch(
                    `${API_URL}/${idYangAkanDihapus}`,
                    { method: 'DELETE' }
                );

                const hasil = await response.json();

                if (!response.ok) {
                    throw new Error(
                        hasil.pesan || 'Gagal menghapus data.'
                    );
                }

                tutupModal();
                await ambilDataPendaftaran();

                alert(hasil.pesan || 'Data berhasil dihapus.');

            } catch (error) {
                console.error(error);
                alert(error.message);

            } finally {
                tombolKonfirmasi.disabled = false;
                tombolKonfirmasi.textContent = 'Ya, Hapus';
            }
        });
    }

    if (tombolBatal) {
        tombolBatal.addEventListener('click', tutupModal);
    }

    if (modal) {
        modal.addEventListener('click', event => {
            if (event.target === modal) {
                tutupModal();
            }
        });
    }

});
