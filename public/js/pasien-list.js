
document.addEventListener('DOMContentLoaded', () => {
    const inputCari = document.getElementById('searchPasien');
    const tabelPasien = document.getElementById('tabelPasien');
    const pesanPencarian = document.getElementById('pesanPencarian');

    if (!inputCari || !tabelPasien || !pesanPencarian) {
        return;
    }

    inputCari.addEventListener('input', () => {
        const kataKunci = inputCari.value.toLowerCase().trim();

        const semuaBaris = tabelPasien.querySelectorAll('.pasien-row');

        let jumlahDitemukan = 0;

        semuaBaris.forEach(baris => {
            const teksBaris = baris.textContent.toLowerCase();

            const cocok = teksBaris.includes(kataKunci);

            baris.style.display = cocok ? '' : 'none';

            if (cocok) {
                jumlahDitemukan++;
            }
        });

        pesanPencarian.classList.toggle(
            'd-none',
            jumlahDitemukan > 0 || semuaBaris.length === 0
        );
    });
});
