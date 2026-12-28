document.addEventListener('DOMContentLoaded', () => {
    const tabelPasien = document.getElementById('tabelPasien');
    const modalHapus = document.getElementById('modalHapus');
    const formHapus = document.getElementById('formHapus');
    const tombolBatal = document.getElementById('batalHapus');
    const statusPasien = document.getElementById('statusPasien');
    const tombolKonfirmasi = formHapus?.querySelector('button[type="submit"]');

    if (!tabelPasien || !modalHapus || !formHapus || !tombolBatal) {
        return;
    }

    let barisTerpilih = null;

    function tutupModal() {
        modalHapus.classList.remove('aktif');
        modalHapus.setAttribute('aria-hidden', 'true');
        formHapus.removeAttribute('action');
        barisTerpilih = null;
    }

    function tampilkanStatus(pesan, tipe) {
        if (!statusPasien) return;

        statusPasien.textContent = pesan;
        statusPasien.className = `alert alert-${tipe}`;
    }

    tabelPasien.addEventListener('click', event => {
        const tombolHapus = event.target.closest('.btn-hapus');

        if (!tombolHapus || !tabelPasien.contains(tombolHapus)) {
            return;
        }

        const action = tombolHapus.dataset.action;

        if (!action) return;

        formHapus.action = action;
        barisTerpilih = tombolHapus.closest('tr');

        modalHapus.classList.add('aktif');
        modalHapus.setAttribute('aria-hidden', 'false');
    });

    tombolBatal.addEventListener('click', tutupModal);

    modalHapus.addEventListener('click', event => {
        if (event.target === modalHapus) {
            tutupModal();
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && modalHapus.classList.contains('aktif')) {
            tutupModal();
        }
    });

    formHapus.addEventListener('submit', async event => {
        event.preventDefault();

        const url = formHapus.action;

        if (!url) return;

        tombolKonfirmasi.disabled = true;
        tombolKonfirmasi.textContent = 'Menghapus...';
        tampilkanStatus('Sedang menghapus data pasien...', 'info');

        try {
            const response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json'
                }
            });

            const hasil = await response.json();

            if (!response.ok || !hasil.success) {
                throw new Error(hasil.message || 'Gagal menghapus data pasien.');
            }

            if (barisTerpilih) {
                barisTerpilih.remove();
            }

            if (!tabelPasien.querySelector('.pasien-row')) {
                tabelPasien.innerHTML = `
                    <tr class="empty-state">
                        <td colspan="7" class="text-center">
                            Belum ada data pasien.
                        </td>
                    </tr>
                `;
            }

            tutupModal();
            tampilkanStatus(hasil.message, 'success');

        } catch (error) {
            console.error(error);
            tampilkanStatus(error.message, 'danger');
        } finally {
            tombolKonfirmasi.disabled = false;
            tombolKonfirmasi.textContent = 'Ya, Hapus';
        }
    });
});
