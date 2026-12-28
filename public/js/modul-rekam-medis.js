(() => {
    const REGEX = {
        diagnosa: /^[a-zA-Z0-9\s.,()\-/]{3,250}$/,
        tindakan: /^[a-zA-Z0-9\s.,()\-/]{3,250}$/,
        resep: /^[a-zA-Z0-9\s.,()\-/+]*$/
    };

    const getToastContainer = () => {
        let el = document.getElementById('rm-toast-stack');
        if (!el) {
            el = document.createElement('div');
            el.id = 'rm-toast-stack';
            el.className = 'toast-stack-custom';
            document.body.appendChild(el);
        }
        return el;
    };

    const showToast = (message, variant = 'info') => {
        const container = getToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast-item-custom toast-${variant}`;
        toast.textContent = message;
        container.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('is-visible'));
        setTimeout(() => {
            toast.classList.remove('is-visible');
            setTimeout(() => toast.remove(), 220);
        }, 3200);
    };

    // --- INDEX: Event Delegation, Custom Modal, Live Search & Counter ---
    const tbody = document.getElementById('rm-tbody');
    const modal = document.getElementById('rm-delete-modal');
    const deleteForm = document.getElementById('rm-delete-form');
    const deleteLabel = document.getElementById('rm-delete-label');
    const btnCancelModal = document.getElementById('rm-cancel-delete');
    const btnCloseModal = document.getElementById('rm-close-delete');
    let lastTrigger = null;

    const closeModal = () => {
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        if (lastTrigger) lastTrigger.focus();
    };

    const openModal = (actionUrl, label, trigger) => {
        if (!modal || !deleteForm) return;
        lastTrigger = trigger;
        deleteForm.setAttribute('action', actionUrl);
        if (deleteLabel) {
            deleteLabel.textContent = label;
        }
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        btnCancelModal?.focus();
    };

    if (modal) {
        btnCancelModal?.addEventListener('click', closeModal);
        btnCloseModal?.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('is-open')) {
                closeModal();
            }
        });
    }

    if (tbody) {
        tbody.addEventListener('click', (e) => {
            const deleteBtn = e.target.closest('[data-action="delete"]');
            if (deleteBtn) {
                openModal(
                    deleteBtn.dataset.url || '',
                    deleteBtn.dataset.label || `ID #${deleteBtn.dataset.id || ''}`,
                    deleteBtn
                );
                return;
            }

            const previewBtn = e.target.closest('[data-action="preview"]');
            if (previewBtn) {
                const row = previewBtn.closest('tr');
                const pasien = row?.children[1]?.textContent?.trim() || '-';
                const diagnosa = row?.children[3]?.textContent?.trim() || '-';
                showToast(`Pratinjau: ${pasien} — ${diagnosa}`, 'info');
            }
        });
    }

    const searchInput = document.getElementById('rm-search');
    const counterEl = document.getElementById('rm-counter');
    const dataRows = tbody ? Array.from(tbody.querySelectorAll('tr[data-rm-row]')) : [];

    const renderCounter = (visibleCount) => {
        if (counterEl) {
            counterEl.textContent = `Menampilkan ${visibleCount} dari ${dataRows.length} rekam medis`;
        }
    };

    if (searchInput && dataRows.length > 0) {
        renderCounter(dataRows.length);
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim().toLowerCase();
            let visible = 0;

            dataRows.forEach((row) => {
                const matches = row.textContent.toLowerCase().includes(query);
                row.classList.toggle('d-none', !matches);
                if (matches) visible += 1;
            });

            renderCounter(visible);
        });
    }

    // --- CREATE / EDIT: Validasi Regex Real-Time + Live Preview ---
    const form = document.getElementById('rm-form');
    if (form) {
        const pendaftaranEl = form.querySelector('[name="pendaftaran_id"]');
        const diagnosaEl = form.querySelector('[name="diagnosa"]');
        const tindakanEl = form.querySelector('[name="tindakan"]');
        const resepEl = form.querySelector('[name="resep_obat"]');
        const previewEl = document.getElementById('rm-live-preview');

        const setFeedback = (el, isValid, message) => {
            el.classList.toggle('is-valid', isValid);
            el.classList.toggle('is-invalid', !isValid);
            const feedback = document.getElementById(`${el.name}-feedback`);
            if (feedback) {
                feedback.textContent = isValid ? '' : message;
            }
        };

        const validate = (el) => {
            if (!el) return true;
            const val = el.value.trim();

            if (el === pendaftaranEl) {
                const ok = val !== '';
                setFeedback(el, ok, 'Wajib memilih pendaftaran pasien.');
                return ok;
            }
            if (el === diagnosaEl) {
                const ok = REGEX.diagnosa.test(val);
                setFeedback(el, ok, 'Diagnosa minimal 3 karakter (huruf, angka, tanda baca umum).');
                return ok;
            }
            if (el === tindakanEl) {
                const ok = REGEX.tindakan.test(val);
                setFeedback(el, ok, 'Tindakan medis minimal 3 karakter.');
                return ok;
            }
            if (el === resepEl) {
                const ok = REGEX.resep.test(val);
                setFeedback(el, ok, 'Resep obat mengandung karakter yang tidak diizinkan.');
                return ok;
            }
            return true;
        };

        const updateLivePreview = () => {
            if (!previewEl) return;
            const selectedOption = pendaftaranEl?.selectedOptions?.[0]?.textContent?.trim() || '-';
            const diag = diagnosaEl?.value?.trim() || '-';
            const tind = tindakanEl?.value?.trim() || '-';
            const resep = resepEl?.value?.trim() || '-';
            previewEl.textContent = `${selectedOption} | Diagnosa: ${diag} | Tindakan: ${tind} | Resep: ${resep}`;
        };

        [pendaftaranEl, diagnosaEl, tindakanEl, resepEl].forEach((el) => {
            if (!el) return;
            const eventType = el.tagName === 'SELECT' ? 'change' : 'input';
            el.addEventListener(eventType, () => {
                validate(el);
                updateLivePreview();
            });
        });

        form.addEventListener('submit', (e) => {
            const results = [
                validate(pendaftaranEl),
                validate(diagnosaEl),
                validate(tindakanEl),
                validate(resepEl)
            ];

            if (results.includes(false)) {
                e.preventDefault();
                showToast('Periksa kembali isian formulir yang ditandai merah.', 'error');
            }
        });

        updateLivePreview();
    }
})();
