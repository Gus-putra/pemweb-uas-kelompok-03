document.addEventListener('DOMContentLoaded', () => {
    const API_URL = '/api/rekam-medis';

    // Helper: Escape/tampilkan pesan toast sederhana (tanpa alert/confirm)
    const showToast = (message, type = 'success') => {
        let container = document.getElementById('rm-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'rm-toast-container';
            container.className = 'position-fixed top-0 end-0 p-3';
            container.style.zIndex = '1080';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `alert alert-${type === 'error' ? 'danger' : 'success'} shadow-sm py-2 px-3 mb-2`;
        toast.setAttribute('role', 'alert');
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => toast.remove(), 3500);
    };

    // Helper: Format tanggal YYYY-MM-DD
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        try {
            return new Date(dateStr).toISOString().split('T')[0];
        } catch {
            return '-';
        }
    };

    // =========================================================================
    // A. HALAMAN DAFTAR (views/rekam_medis/index.ejs)
    // =========================================================================
    const tbody = document.getElementById('rm-tbody');
    const searchInput = document.getElementById('rm-search');
    const counterBadge = document.getElementById('rm-counter');
    const deleteModal = document.getElementById('rm-delete-modal');
    const deleteLabel = document.getElementById('rm-delete-label');
    const deleteForm = document.getElementById('rm-delete-form');
    const btnCloseDelete = document.getElementById('rm-close-delete');
    const btnCancelDelete = document.getElementById('rm-cancel-delete');

    let activeDeleteId = null;
    let searchTimeout = null;

    if (tbody) {
        // State 1 & 2: Loading
        const renderLoading = () => {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 8;
            td.className = 'text-center py-4 text-muted';
            td.textContent = 'Memuat data rekam medis...';
            tr.appendChild(td);
            tbody.replaceChildren(tr);
            if (counterBadge) counterBadge.textContent = 'Memuat...';
        };

        // State 4: Empty
        const renderEmpty = (keyword = '') => {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 8;
            td.className = 'text-center py-4 text-muted';
            td.textContent = keyword
                ? `Tidak ditemukan rekam medis untuk kata kunci "${keyword}".`
                : 'Belum ada data rekam medis.';
            tr.appendChild(td);
            tbody.replaceChildren(tr);
            if (counterBadge) counterBadge.textContent = 'Menampilkan 0 rekam medis';
        };

        // State 5: Error + Retry
        const renderError = (errMessage, retryCallback) => {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 8;
            td.className = 'text-center py-4 text-danger';

            const msg = document.createElement('p');
            msg.className = 'mb-2';
            msg.textContent = `Gagal memuat data: ${errMessage}`;

            const btnRetry = document.createElement('button');
            btnRetry.type = 'button';
            btnRetry.className = 'btn btn-outline-danger btn-sm';
            btnRetry.textContent = 'Coba Lagi';
            btnRetry.addEventListener('click', retryCallback);

            td.appendChild(msg);
            td.appendChild(btnRetry);
            tr.appendChild(td);
            tbody.replaceChildren(tr);
            if (counterBadge) counterBadge.textContent = 'Gagal memuat data';
        };

        // State 3: Success (DocumentFragment + textContent anti-XSS)
        const renderRows = (data) => {
            const fragment = document.createDocumentFragment();

            data.forEach((rm) => {
                const tr = document.createElement('tr');
                tr.setAttribute('data-rm-row', '');

                const cells = [
                    rm.id,
                    rm.nama_pasien || '-',
                    rm.nama_dokter || '-',
                    rm.diagnosa || '-',
                    rm.tindakan || '-',
                    rm.resep_obat || '-',
                    formatDate(rm.tanggal_daftar)
                ];

                cells.forEach((val) => {
                    const td = document.createElement('td');
                    td.textContent = val;
                    tr.appendChild(td);
                });

                const tdAksi = document.createElement('td');
                tdAksi.className = 'text-nowrap';

                const btnEdit = document.createElement('a');
                btnEdit.href = `/rekam-medis/${rm.id}/edit`;
                btnEdit.className = 'btn btn-warning btn-sm me-1';
                btnEdit.textContent = 'Edit';

                const btnHapus = document.createElement('button');
                btnHapus.type = 'button';
                btnHapus.className = 'btn btn-danger btn-sm';
                btnHapus.setAttribute('data-action', 'delete');
                btnHapus.setAttribute('data-id', rm.id);
                btnHapus.setAttribute('data-label', `${rm.nama_pasien || 'Pasien'} (#${rm.id})`);
                btnHapus.textContent = 'Hapus';

                tdAksi.appendChild(btnEdit);
                tdAksi.appendChild(btnHapus);
                tr.appendChild(tdAksi);

                fragment.appendChild(tr);
            });

            tbody.replaceChildren(fragment);
            if (counterBadge) {
                counterBadge.textContent = `Menampilkan ${data.length} rekam medis`;
            }
        };

        // Fetch data dari REST API
        const loadRekamMedis = async (keyword = '') => {
            renderLoading();
            try {
                const url = keyword
                    ? `${API_URL}?q=${encodeURIComponent(keyword)}`
                    : API_URL;
                const res = await fetch(url);
                const hasil = await res.json().catch(() => ({}));

                if (!res.ok || !hasil.sukses) {
                    throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
                }

                const rows = Array.isArray(hasil.data) ? hasil.data : [];
                if (rows.length === 0) {
                    renderEmpty(keyword);
                } else {
                    renderRows(rows);
                }
            } catch (err) {
                renderError(err.message, () => loadRekamMedis(keyword));
            }
        };

        // Live search dengan debounce 300ms
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                const keyword = e.target.value.trim();
                searchTimeout = setTimeout(() => {
                    loadRekamMedis(keyword);
                }, 300);
            });
        }

        // Event Delegation untuk tombol Hapus
        tbody.addEventListener('click', (e) => {
            const btnDelete = e.target.closest('button[data-action="delete"]');
            if (!btnDelete || !deleteModal) return;

            activeDeleteId = btnDelete.getAttribute('data-id');
            const label = btnDelete.getAttribute('data-label') || `#${activeDeleteId}`;
            if (deleteLabel) deleteLabel.textContent = label;
            deleteModal.classList.add('show');
            deleteModal.style.display = 'flex';
            deleteModal.setAttribute('aria-hidden', 'false');
        });

        const closeModal = () => {
            if (!deleteModal) return;
            deleteModal.classList.remove('show');
            deleteModal.style.display = 'none';
            deleteModal.setAttribute('aria-hidden', 'true');
            activeDeleteId = null;
        };

        if (btnCloseDelete) btnCloseDelete.addEventListener('click', closeModal);
        if (btnCancelDelete) btnCancelDelete.addEventListener('click', closeModal);

        // Submit hapus via Fetch DELETE (Zero-Reload)
        if (deleteForm) {
            deleteForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                if (!activeDeleteId) return;

                const btnSubmit = deleteForm.querySelector('button[type="submit"]');
                if (btnSubmit) btnSubmit.disabled = true;

                try {
                    const res = await fetch(`${API_URL}/${activeDeleteId}`, {
                        method: 'DELETE'
                    });
                    const hasil = await res.json().catch(() => ({}));

                    if (!res.ok || !hasil.sukses) {
                        throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
                    }

                    closeModal();
                    showToast(hasil.pesan || 'Rekam medis berhasil dihapus.');
                    await loadRekamMedis(searchInput ? searchInput.value.trim() : '');
                } catch (err) {
                    showToast(err.message || 'Gagal menghapus data.', 'error');
                } finally {
                    if (btnSubmit) btnSubmit.disabled = false;
                }
            });
        }

        // Muat data awal dari API
        loadRekamMedis();
    }

    // =========================================================================
    // B. HALAMAN TAMBAH & EDIT (create.ejs & edit.ejs)
    // =========================================================================
    const form = document.getElementById('rm-form');
    if (form) {
        const pendaftaranSelect = form.querySelector('[name="pendaftaran_id"]');
        const diagnosaInput = form.querySelector('[name="diagnosa"]');
        const tindakanInput = form.querySelector('[name="tindakan"]');
        const resepInput = form.querySelector('[name="resep_obat"]');
        const previewBox = document.getElementById('rm-live-preview');
        const btnSubmit = form.querySelector('button[type="submit"]');

        // Deteksi mode Edit dari atribut action form
        const actionAttr = form.getAttribute('action') || '';
        const editMatch = actionAttr.match(/\/rekam-medis\/(\d+)/);
        const isEditMode = Boolean(editMatch && actionAttr.includes('_method=PUT'));
        const editId = isEditMode ? editMatch[1] : null;

        const updatePreview = () => {
            if (!previewBox) return;
            const d = diagnosaInput?.value.trim() || '-';
            const t = tindakanInput?.value.trim() || '-';
            previewBox.textContent = `Pratinjau — Diagnosa: ${d} | Tindakan: ${t}`;
        };

        const validateForm = () => {
            let valid = true;

            const setFieldState = (input, feedbackId, isValid, message) => {
                const fb = document.getElementById(feedbackId);
                if (!input) return;
                if (isValid) {
                    input.classList.remove('is-invalid');
                    input.classList.add('is-valid');
                    if (fb) fb.textContent = '';
                } else {
                    input.classList.remove('is-valid');
                    input.classList.add('is-invalid');
                    if (fb) fb.textContent = message;
                    valid = false;
                }
            };

            setFieldState(
                pendaftaranSelect,
                'pendaftaran_id-feedback',
                Boolean(pendaftaranSelect?.value),
                'Pilih pendaftaran terlebih dahulu.'
            );
            setFieldState(
                diagnosaInput,
                'diagnosa-feedback',
                Boolean(diagnosaInput?.value.trim().length >= 3),
                'Diagnosa minimal 3 karakter.'
            );
            setFieldState(
                tindakanInput,
                'tindakan-feedback',
                Boolean(tindakanInput?.value.trim().length >= 3),
                'Tindakan medis minimal 3 karakter.'
            );

            return valid;
        };

        [pendaftaranSelect, diagnosaInput, tindakanInput, resepInput].forEach((el) => {
            if (!el) return;
            el.addEventListener('input', () => {
                validateForm();
                updatePreview();
            });
        });
        updatePreview();

        // Submit Tambah / Edit via Fetch POST atau PUT
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!validateForm()) return;

            if (btnSubmit) btnSubmit.disabled = true;

            const payload = {
                pendaftaran_id: pendaftaranSelect.value,
                diagnosa: diagnosaInput.value.trim(),
                tindakan: tindakanInput.value.trim(),
                resep_obat: resepInput.value.trim() || null
            };

            try {
                const url = isEditMode ? `${API_URL}/${editId}` : API_URL;
                const method = isEditMode ? 'PUT' : 'POST';

                const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const hasil = await res.json().catch(() => ({}));

                if (!res.ok || !hasil.sukses) {
                    throw new Error(hasil.pesan || `HTTP Error ${res.status}`);
                }

                showToast(hasil.pesan || 'Data berhasil disimpan.');
                setTimeout(() => {
                    window.location.href = '/rekam-medis';
                }, 600);
            } catch (err) {
                showToast(err.message || 'Gagal menyimpan data.', 'error');
            } finally {
                if (btnSubmit) btnSubmit.disabled = false;
            }
        });
    }
});
