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

    confirmDelete.addEventListener('click', () => {
        if (selectedForm) {
            selectedForm.submit();
            deleteModal.classList.remove('active');
            selectedForm = null;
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
        // Live Search Dokter
    const searchDokter = document.getElementById('searchDokter');

    if (searchDokter) {
        searchDokter.addEventListener('input', () => {
            const keyword = searchDokter.value.toLowerCase();
            const rows = document.querySelectorAll('tbody tr');

            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(keyword) ? '' : 'none';
            });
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