
document.addEventListener('DOMContentLoaded', () => {
    const tabelPasien = document.getElementById('tabelPasien');
    const modalHapus = document.getElementById('modalHapus');
    const formHapus = document.getElementById('formHapus');
    const tombolBatal = document.getElementById('batalHapus');

    if (!tabelPasien || !modalHapus || !formHapus || !tombolBatal) {
        return;
    }

    // Membuka modal menggunakan Event Delegation dan closest().
    tabelPasien.addEventListener('click', event => {
        const tombolHapus = event.target.closest('.btn-hapus');

        if (!tombolHapus || !tabelPasien.contains(tombolHapus)) {
            return;
        }

        const action = tombolHapus.dataset.action;

        if (!action) return;

        formHapus.action = action;

        modalHapus.classList.add('aktif');
        modalHapus.setAttribute('aria-hidden', 'false');
    });

    // Menutup modal melalui tombol Batal.
    tombolBatal.addEventListener('click', () => {
        modalHapus.classList.remove('aktif');
        modalHapus.setAttribute('aria-hidden', 'true');
        formHapus.removeAttribute('action');
    });

    // Menutup modal jika pengguna klik area luar modal.
    modalHapus.addEventListener('click', event => {
        if (event.target === modalHapus) {
            modalHapus.classList.remove('aktif');
            modalHapus.setAttribute('aria-hidden', 'true');
            formHapus.removeAttribute('action');
        }
    });

    // Menutup modal menggunakan tombol Escape.
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && modalHapus.classList.contains('aktif')) {
            modalHapus.classList.remove('aktif');
            modalHapus.setAttribute('aria-hidden', 'true');
            formHapus.removeAttribute('action');
        }
    });
});
