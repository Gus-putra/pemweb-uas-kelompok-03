document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');

    if (form && form.querySelector('[name="nama_dokter"]')) {

    const rules = {
        nama_dokter: /^[A-Za-zÀ-ÿ\s.,'-]{3,100}$/,
        spesialisasi: /^[A-Za-zÀ-ÿ\s-]{3,50}$/,
        jadwal_praktik: /^[A-Za-z0-9\s,:-]{3,100}$/,
        no_telepon: /^[0-9+\-\s]{10,15}$/
    };

    function validateInput(input) {
        const regex = rules[input.name];
        const error = input.parentElement.querySelector('.error-message');
        const valid = regex.test(input.value.trim());

        input.classList.toggle('is-valid', valid);
        input.classList.toggle('is-invalid', !valid);

        error.textContent = valid
            ? ''
            : 'Format input tidak valid. Periksa kembali data yang dimasukkan.';

        return valid;
    }

    form.querySelectorAll('input').forEach(input => {
        const error = document.createElement('small');
        error.className = 'error-message text-danger';
        input.parentElement.appendChild(error);

        input.addEventListener('input', () => {
            validateInput(input);
        });
    });

    form.addEventListener('submit', event => {
        let formValid = true;

        form.querySelectorAll('input').forEach(input => {
            if (!validateInput(input)) {
                formValid = false;
            }
        });

        if (!formValid) {
            event.preventDefault();
        }
    });
    }
    if (document.getElementById('deleteModal')) {
        // Custom Modal Hapus Dokter
    const deleteModal = document.getElementById('deleteModal');
    const cancelDelete = document.getElementById('cancelDelete');
    const confirmDelete = document.getElementById('confirmDelete');

    let selectedForm = null;

    document.addEventListener('click', event => {
        const deleteButton = event.target.closest('.btn-delete');

        if (deleteButton) {
            event.preventDefault();
            selectedForm = deleteButton.closest('form');
            deleteModal.classList.add('active');
        }
    });

    cancelDelete.addEventListener('click', () => {
        deleteModal.classList.remove('active');
        selectedForm = null;
    });

    confirmDelete.addEventListener('click', async () => {
    if (selectedForm) {
        const id = selectedForm.action.match(/\/dokter\/(\d+)/)[1];

        try {
            const response = await fetch(`/api/dokter/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Gagal menghapus data dokter');
            }

            selectedForm.closest('tr').remove();

            deleteModal.classList.remove('active');
            selectedForm = null;

            const toast = document.getElementById('toastNotification');

            if (toast) {
                toast.textContent = 'Data dokter berhasil dihapus!';
                toast.classList.add('active');
            }

        } catch (error) {
            console.error(error);
            alert('Gagal menghapus data dokter.');
        }
    }
});

    deleteModal.addEventListener('click', event => {
        if (event.target === deleteModal) {
            deleteModal.classList.remove('active');
            selectedForm = null;
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            deleteModal.classList.remove('active');
            selectedForm = null;
        }
    });
    }
    // Live Search Dokter menggunakan Fetch API
    const searchDokter = document.getElementById('searchDokter');
    const tabelDokter = document.querySelector('tbody');

    if (searchDokter && tabelDokter) {
        let timerPencarian;

        searchDokter.addEventListener('input', () => {
            clearTimeout(timerPencarian);

            timerPencarian = setTimeout(async () => {
                const keyword = searchDokter.value.trim();

                tabelDokter.innerHTML = `
                    <tr>
                        <td colspan="6" class="text-center">Memuat data...</td>
                    </tr>
                `;

                try {
                    const response = await fetch(
                        `/api/dokter?q=${encodeURIComponent(keyword)}`
                    );

                    if (!response.ok) {
                        throw new Error('Gagal mengambil data dokter');
                    }

                    const hasil = await response.json();
                    tabelDokter.innerHTML = '';

                    if (hasil.data.length === 0) {
                        tabelDokter.innerHTML = `
                            <tr>
                                <td colspan="6" class="text-center">
                                    Data dokter tidak ditemukan.
                                </td>
                            </tr>
                        `;
                        return;
                    }

                    hasil.data.forEach(d => {
                        tabelDokter.innerHTML += `
                            <tr>
                                <td>${d.id}</td>
                                <td>${d.nama_dokter}</td>
                                <td>${d.spesialisasi}</td>
                                <td>${d.jadwal_praktik}</td>
                                <td>${d.no_telepon}</td>
                                <td>
                                    <a href="/dokter/${d.id}/edit"
                                    class="btn btn-warning btn-sm">Edit</a>
                                    <form action="/dokter/${d.id}?_method=DELETE"
                                        method="POST" class="d-inline">
                                        <button type="submit"
                                                class="btn btn-danger btn-sm btn-delete">
                                            Hapus
                                        </button>
                                    </form>
                                </td>
                            </tr>
                        `;
                    });
                } catch (error) {
                    tabelDokter.innerHTML = `
                        <tr>
                            <td colspan="6" class="text-center text-danger">
                                Gagal memuat data.
                                <button type="button" id="retryDokter"
                                        class="btn btn-sm btn-primary">
                                    Coba Lagi
                                </button>
                            </td>
                        </tr>
                    `;

                    document.getElementById('retryDokter')
                        .addEventListener('click', () => searchDokter.dispatchEvent(new Event('input')));
                }
            }, 300);
        });
        // Memuat daftar dokter saat halaman dibuka
        searchDokter.dispatchEvent(new Event('input'));
    }
    // Edit Dokter menggunakan Fetch API
    const formEditDokter = document.getElementById('formEditDokter');

    if (formEditDokter) {
        formEditDokter.addEventListener('submit', async (event) => {
            event.preventDefault();

            if (!formEditDokter.checkValidity()) {
                formEditDokter.reportValidity();
                return;
            }

            const id = formEditDokter.dataset.id;
            const data = Object.fromEntries(new FormData(formEditDokter));

            try {
                const response = await fetch(`/api/dokter/${id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const hasil = await response.json();

                if (!response.ok) {
                    throw new Error(hasil.pesan || 'Gagal memperbarui data dokter');
                }

                let pesan = document.getElementById('pesanEditDokter');

                if (!pesan) {
                    pesan = document.createElement('div');
                    pesan.id = 'pesanEditDokter';
                    pesan.className = 'alert alert-success mt-3';
                    formEditDokter.after(pesan);
                }

                pesan.textContent = hasil.pesan;

            } catch (error) {
                console.error(error);

                let pesan = document.getElementById('pesanEditDokter');

                if (!pesan) {
                    pesan = document.createElement('div');
                    pesan.id = 'pesanEditDokter';
                    pesan.className = 'alert alert-danger mt-3';
                    formEditDokter.after(pesan);
                }

                pesan.textContent = error.message;
            }
        });
    }
    // Tambah Dokter menggunakan Fetch API
    const formTambahDokter = document.getElementById('formTambahDokter');

    if (formTambahDokter) {
        formTambahDokter.addEventListener('submit', async (event) => {
            event.preventDefault();

            if (!formTambahDokter.checkValidity() ||
                formTambahDokter.querySelector('.is-invalid')) {
                return;
            }

            const data = Object.fromEntries(
                new FormData(formTambahDokter)
            );

            try {
                const response = await fetch('/api/dokter', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const hasil = await response.json();

                if (!response.ok) {
                    throw new Error(hasil.pesan || 'Gagal menambahkan dokter');
                }

                formTambahDokter.reset();

                let pesan = document.getElementById('pesanTambahDokter');

                if (!pesan) {
                    pesan = document.createElement('div');
                    pesan.id = 'pesanTambahDokter';
                    pesan.className = 'alert alert-success mt-3';
                    formTambahDokter.after(pesan);
                }

                pesan.textContent = hasil.pesan;

            } catch (error) {
                console.error(error);

                let pesan = document.getElementById('pesanTambahDokter');

                if (!pesan) {
                    pesan = document.createElement('div');
                    pesan.id = 'pesanTambahDokter';
                    pesan.className = 'alert alert-danger mt-3';
                    formTambahDokter.after(pesan);
                }

                pesan.textContent = error.message;
            }
        });
    }
    // Toast Notification
const toast = document.getElementById('toastNotification');

if (toast) {
    toast.classList.add('active');

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}
});