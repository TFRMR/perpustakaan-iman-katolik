// Tampilan utama: geser ayat, menu bawah, dan tombol pasang ke layar utama
(() => {
  const $id = i => document.getElementById(i);
  const el = (tag, teks) => { const e = document.createElement(tag); if (teks) e.textContent = teks; return e; };
  const gaya = el('style', `
    body { padding-bottom: 6rem; }
    .tab { display: none; }
    html { overflow-x: hidden; }
    #menu-bawah { position: fixed; left: 0; right: 0; bottom: 0; z-index: 20; display: flex; height: 58px; margin: 0;
      background: #081a13; border-top: 1px solid rgba(217,178,90,.35); }
    #menu-bawah button { flex: 1; border: 0; border-radius: 0; background: none; color: #a9b8a4; font-size: .72rem; line-height: 1.3; padding: .2rem; }
    #menu-bawah button span { display: block; font-size: 1.15rem; }
    #menu-bawah button[aria-pressed="true"] { color: #d9b25a; }
    #pik-layar { bottom: auto !important; height: calc(100vh - 58px); height: calc(100dvh - 58px); }
    #pik-layar section { padding: 3rem 1rem 1rem !important; }
    #pik-layar section p { max-height: 60% !important; }
    #pik-layar > button { display: none; }
    #pasang { position: fixed; top: .6rem; right: .6rem; z-index: 13; font-size: .75rem; padding: .3rem .7rem;
      border-radius: 99px; background: #0f2a20; color: #d9b25a; }
  `);
  document.head.append(gaya);

  // ---------- Menu bawah ----------
  const menu = el('nav');
  menu.id = 'menu-bawah';
  const tombol = {};
  const tutupSlide = () => [...document.querySelectorAll('button')].find(b => b.textContent === '✕ Tutup' && b.parentElement.style.display !== 'none')?.click();
  const pilih = nama => { for (const n in tombol) tombol[n].setAttribute('aria-pressed', String(n === nama)); };

  async function bukaAyat() {
    pilih('Ayat');
    await window.pikSlide('acak');
    const tutup = [...document.querySelectorAll('button')].find(b => b.textContent === '✕ Tutup');
    if (tutup) tutup.parentElement.id = 'pik-layar';
  }
  function bukaRuang(nama, tab) {
    tutupSlide();
    pilih(nama);
    tab.click();
    scrollTo(0, 0);
  }
  const komunitas = [...document.querySelectorAll('.tab button')].find(b => b.textContent === 'Komunitas');
  for (const [nama, ikon, aksi] of [
    ['Ayat', '✝', bukaAyat],
    ['Kitab Suci', '📖', () => bukaRuang('Kitab Suci', $id('tab-kitab'))],
    ['Dokumen', '📜', () => bukaRuang('Dokumen', $id('tab-dokumen'))],
    ['Profil', '👤', () => bukaRuang('Profil', komunitas)]
  ]) {
    const b = el('button');
    b.append(el('span', ikon), nama);
    b.onclick = aksi;
    tombol[nama] = b;
    menu.append(b);
  }
  document.body.append(menu);
  document.addEventListener('pik-slide', () => pilih('Ayat'));

  // Kolom cari selalu kosong setelah halaman dimuat ulang
  const kolom = ['kata', 'cari-dok'].map($id).filter(Boolean);
  const kosongkan = () => kolom.forEach(i => { i.value = ''; i.dispatchEvent(new Event('input')); });
  kolom.forEach(i => { i.autocomplete = 'off'; i.type = 'search'; });
  kosongkan();
  addEventListener('pageshow', () => setTimeout(kosongkan, 0));
  // Menghapus isi kolom cari mengembalikan tampilan pasal
  $id('kata').addEventListener('input', e => { if (e.isTrusted && !e.target.value) tampil(); });

  // Buka geser ayat begitu data siap
  (async () => {
    const tunggu = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 100 && !daftar.length; i++) await tunggu(100);
    if (!window.pikSlide || !daftar.length) return;
    await Promise.race([window.pikSiap, tunggu(2500)]);
    if (!Object.values(tombol).some(b => b.getAttribute('aria-pressed') === 'true')) await bukaAyat();
  })();

  // ---------- Pasang ke layar utama ----------
  const terpasang = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (terpasang) return;
  const pasang = el('button', '✝ Pasang');
  pasang.id = 'pasang';
  pasang.hidden = true;
  document.body.append(pasang);
  let tawaran;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); tawaran = e; pasang.hidden = false; });
  addEventListener('appinstalled', () => { pasang.hidden = true; });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (ios) pasang.hidden = false;
  pasang.onclick = async () => {
    if (ios) return alert('Di Safari: tekan tombol Bagikan, lalu pilih "Tambah ke Layar Utama".');
    tawaran.prompt();
    if ((await tawaran.userChoice).outcome === 'accepted') pasang.hidden = true;
  };
})();
