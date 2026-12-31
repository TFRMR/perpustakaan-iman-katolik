// Alamat per menu (#ayat, #kitab, #dokumen, #profil): refresh tetap di menu, tombol kembali berfungsi
(() => {
  const menu = document.getElementById('menu-bawah');
  if (!menu) return;
  const ALAMAT = { 'Ayat': '#ayat', 'Kitab Suci': '#kitab', 'Dokumen': '#dokumen', 'Profil': '#profil' };
  const tombol = {};
  for (const b of menu.querySelectorAll('button')) {
    const nama = b.lastChild.textContent;
    tombol[ALAMAT[nama]] = b;
    b.addEventListener('click', () => catat(ALAMAT[nama]));
  }

  let dariRiwayat = false;
  function catat(alamat) {
    if (dariRiwayat || location.hash === alamat) return;
    history[location.hash ? 'pushState' : 'replaceState'](null, '', alamat);
  }
  // Layar ayat juga bisa dibuka dari Mode Fokus
  document.addEventListener('pik-slide', () => catat('#ayat'));

  async function buka(alamat) {
    const b = tombol[alamat];
    if (!b) return;
    if (alamat === '#profil') await window.pikSiap;   // tunggu akun siap
    if (alamat !== location.hash) return;             // sudah pindah lagi
    dariRiwayat = true;
    b.click();
    dariRiwayat = false;
  }
  addEventListener('popstate', () => buka(location.hash || '#ayat'));

  // Saat dimuat ulang: kembali ke menu terakhir
  const awal = location.hash;
  if (tombol[awal] && awal !== '#ayat') {
    tombol[awal].setAttribute('aria-pressed', 'true');   // mencegah layar ayat terbuka sendiri
    buka(awal);
  }
})();
