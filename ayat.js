// Dropdown Ayat: pilih kitab, bab, lalu ayat; halaman langsung menuju ayat itu
(() => {
  const bab = document.getElementById('pasal'), isi = document.getElementById('isi');
  if (!bab || !isi) return;
  const gaya = document.createElement('style');
  gaya.textContent = `
    nav #kitab { flex: 1 1 100%; }
    nav #pasal, nav #ayat { flex: 1 1 0; min-width: 0; }
    #isi p.pik-dipilih { outline: 2px solid #d9b25a; outline-offset: 4px; border-radius: 4px; }
  `;
  document.head.append(gaya);

  const ayat = document.createElement('select');
  ayat.id = 'ayat';
  ayat.setAttribute('aria-label', 'Ayat');
  bab.after(ayat);

  // Daftar ayat mengikuti bab yang sedang tampil
  const paragraf = nomor => [...isi.querySelectorAll('p')].find(p => p.querySelector('sup')?.textContent === nomor);
  function isiAyat() {
    const nomor = [...isi.querySelectorAll('p > sup')].map(s => s.textContent).filter(t => /^\d+$/.test(t));
    ayat.replaceChildren(new Option('Ayat…', ''), ...nomor.map(n => new Option('Ayat ' + n, n)));
    ayat.disabled = !nomor.length;   // di hasil pencarian tidak dipakai
  }
  ayat.onchange = () => {
    isi.querySelector('.pik-dipilih')?.classList.remove('pik-dipilih');
    const p = ayat.value && paragraf(ayat.value);
    if (!p) return;
    p.classList.add('pik-dipilih');
    p.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  new MutationObserver(isiAyat).observe(isi, { childList: true });
  isiAyat();
})();
