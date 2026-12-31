// Tombol "Cari" di semua kolom pencarian
(() => {
  const gaya = document.createElement('style');
  gaya.textContent = `
    .pik-baris-cari { display: flex; gap: .5rem; margin-top: 1rem; }
    .pik-baris-cari input { flex: 1; min-width: 0; margin: 0 !important; width: auto !important; }
    .pik-cari, #cari button { background: #d9b25a; color: #10241b; border: 0; border-radius: 8px;
      font-weight: 600; white-space: nowrap; padding: .55rem 1rem; cursor: pointer; }
    .pik-cari:active, #cari button:active { transform: scale(.95); filter: brightness(1.15); }
  `;
  document.head.append(gaya);

  const getar = () => navigator.vibrate?.(15);   // sentuhan kecil di HP

  // Kitab Suci sudah punya tombol: diberi ikon, dan keyboard ditutup setelah mencari
  const form = document.getElementById('cari'), kata = document.getElementById('kata');
  if (form && kata) {
    form.querySelector('button').textContent = '🔍 Cari';
    kata.placeholder = 'Cari atau tanya, mis. takut';
    form.addEventListener('submit', () => { getar(); kata.blur(); });
  }

  // Kolom lain: daftar dokumen, isi dokumen, dan anggota
  function pasang() {
    for (const i of document.querySelectorAll('#cari-dok, #cari-isi, input[placeholder="Cari username"]')) {
      if (i.parentElement.classList.contains('pik-baris-cari')) continue;
      const baris = document.createElement('div');
      baris.className = 'pik-baris-cari';
      const tombol = document.createElement('button');
      tombol.type = 'button';
      tombol.className = 'pik-cari';
      tombol.textContent = '🔍 Cari';
      tombol.onclick = () => {
        getar();
        i.dispatchEvent(new Event('input'));
        i.blur();
        baris.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      i.addEventListener('keydown', e => { if (e.key === 'Enter') tombol.click(); });
      i.before(baris);
      baris.append(i, tombol);
    }
    const dok = document.getElementById('cari-dok');
    if (dok) dok.placeholder = 'Cari atau tanya, mis. mengampuni';
  }
  pasang();
  new MutationObserver(pasang).observe(document.body, { childList: true, subtree: true });
})();
