document.addEventListener('DOMContentLoaded', () => {
    const inputCari = document.getElementById('searchPasien');
    const tabelPasien = document.getElementById('tabelPasien');
    const pesanPencarian = document.getElementById('pesanPencarian');
    const statusPasien = document.getElementById('statusPasien');

    if (!inputCari || !tabelPasien || !statusPasien) return;

    let timerPencarian;

    function tampilkanStatus(pesan, tipe) {
        statusPasien.textContent = pesan;
        statusPasien.className = `alert alert-${tipe}`;
    }

    function formatTanggal(tanggal) {
        if (!tanggal) return '-';
        return new Date(tanggal).toLocaleDateString('id-ID');
    }

    async function muatPasien(keyword = '') {
        tampilkanStatus('Memuat data pasien...', 'info');

        try {
            const response = await fetch(
                `/api/pasien?q=${encodeURIComponent(keyword)}`
            );

            const hasil = await response.json();

            if (!response.ok || !hasil.success) {
                throw new Error(hasil.message || 'Gagal mengambil data pasien');
            }

            tabelPasien.innerHTML = '';

            if (hasil.data.length === 0) {
                pesanPencarian.classList.add('d-none');

                const baris = document.createElement('tr');
                baris.innerHTML = `
                    <td colspan="7" class="text-center">
                        Tidak ada data pasien.
                    </td>
                `;
                tabelPasien.appendChild(baris);

                tampilkanStatus('Data pasien tidak ditemukan.', 'warning');
                return;
            }

            hasil.data.forEach(p => {
                const baris = document.createElement('tr');
                baris.className = 'pasien-row';

                const data = [
                    p.id,
                    p.nik,
                    p.nama,
                    p.jenis_kelamin,
                    formatTanggal(p.tanggal_lahir),
                    p.no_telepon
                ];

                data.forEach(nilai => {
                    const kolom = document.createElement('td');
                    kolom.textContent = nilai ?? '-';
                    baris.appendChild(kolom);
                });

                const aksi = document.createElement('td');

                const tombolEdit = document.createElement('a');
                tombolEdit.href = `/pasien/${p.id}/edit`;
                tombolEdit.className = 'btn btn-warning btn-sm me-1';
                tombolEdit.textContent = 'Edit';

                const tombolHapus = document.createElement('button');
                tombolHapus.type = 'button';
                tombolHapus.className = 'btn btn-danger btn-sm btn-hapus';
                tombolHapus.dataset.action = `/api/pasien/${p.id}`;
                tombolHapus.textContent = 'Hapus';

                aksi.append(tombolEdit, tombolHapus);
                baris.appendChild(aksi);

                tabelPasien.appendChild(baris);
            });

            pesanPencarian.classList.add('d-none');
            tampilkanStatus(
                `${hasil.data.length} data pasien berhasil dimuat.`,
                'success'
            );

        } catch (error) {
            console.error(error);
            tabelPasien.innerHTML = '';
            tampilkanStatus(
                'Gagal memuat data pasien. Periksa koneksi server.',
                'danger'
            );
        }
    }

    inputCari.addEventListener('input', () => {
        clearTimeout(timerPencarian);

        timerPencarian = setTimeout(() => {
            muatPasien(inputCari.value.trim());
        }, 300);
    });

    muatPasien();
});
