// Indeks Topik di menu Dokumen: ringkasan sendiri + rujukan; teks dokumen tetap di sumbernya
(() => {
  const tab = document.getElementById('tab-dokumen');
  const cari = document.getElementById('cari-dok');
  const daftarDok = document.getElementById('daftar-dok');
  if (!tab || !cari || !daftarDok) return;
  const el = (tag, teks, gaya) => {
    const e = document.createElement(tag);
    if (teks) e.textContent = teks;
    if (gaya) e.style.cssText = gaya;
    return e;
  };
  const btn = (teks, aksi) => { const b = el('button', teks, 'margin:.2rem'); b.className = 'kecil'; b.onclick = aksi; return b; };
  const tautan = (teks, url) => {
    const a = el('a', teks, 'display:inline-block;margin:.2rem .4rem;color:var(--emas,#d9b25a)');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    return a;
  };
  const kecil = t => t.toLowerCase().trim();
  const wadah = el('div', '', 'margin-top:1rem');
  daftarDok.before(wadah);

  let topik, katalog, semua = false;
  async function muat() {   // baru dimuat saat menu Dokumen dibuka
    if (topik) return;
    const [a, b] = await Promise.all(['data/indeks.json', 'data/dokumen.json'].map(u => fetch(u).then(r => {
      if (!r.ok) throw new Error();
      return r.json();
    })));
    topik = a;
    katalog = new Map(b.flatMap(k => k.isi).map(d => [d.judul, d]));
  }

  function daftar() {
    daftarDok.hidden = false;
    const q = kecil(cari.value);
    const cocok = q.length < 3 ? topik : topik.filter(t =>
      `${t.judul} ${t.kata} ${t.ringkasan}`.toLowerCase().includes(q) || t.kata.split(' ').some(k => k.length > 3 && q.includes(k)));
    const tampil = semua || q.length >= 3 ? cocok : cocok.slice(0, 6);
    wadah.replaceChildren();
    if (!tampil.length) return;
    wadah.append(el('strong', 'Topik'), el('div'), ...tampil.map(t => btn(t.judul, () => kartu(t))));
    if (q.length < 3) wadah.append(el('div'), btn(semua ? 'Ringkas' : 'Lihat semua topik', () => { semua = !semua; daftar(); }));
  }

  async function bukaAyat(tempat, [nama, pasal, awal, akhir]) {
    tempat.textContent = 'Memuat…';
    try {
      const b = (await ambil('books.json')).find(x => x.name === nama);
      const k = b && await ambil(`kitab/${b.id}.json`);
      const ayat = k?.chapters.find(c => c.chapter === pasal)?.verses.filter(v => v.verse >= awal && v.verse <= akhir) || [];
      tempat.replaceChildren(...(ayat.length ? ayat.map(v => el('p', `${v.verse}. ${v.text}`)) : [el('p', 'Teks tidak dimuat di versi ini. Buka rujukannya di Alkitab Anda.')]));
    } catch (e) { tempat.textContent = 'Teks belum bisa dimuat.'; }
  }

  function kartu(t) {
    daftarDok.hidden = true;
    const isi = el('div', '', 'border:1px solid var(--garis,#999);border-radius:12px;padding:1rem;margin-top:.5rem');
    isi.append(el('h3', t.judul, 'margin-top:0'), el('p', t.ringkasan), el('strong', 'Kitab Suci'));
    for (const r of t.ayat) {
      const tempat = el('div');
      const rujuk = `${r[0]} ${r[1]}:${r[2]}${r[3] > r[2] ? '-' + r[3] : ''}`;
      isi.append(el('div'), btn(rujuk, () => bukaAyat(tempat, r)), tempat);
    }
    const sumber = (judul, nomor) => {
      const d = katalog.get(judul);
      const salin = btn('Salin nomor', async () => { await navigator.clipboard.writeText(nomor.split(/[–,]/)[0].trim()); salin.textContent = 'Tersalin'; });
      isi.append(el('p', `${judul}, no. ${nomor}`, 'margin-bottom:0'), salin);
      if (d?.tautan) isi.append(tautan('Buka sumbernya ↗', d.tautan));
    };
    if (t.poin) isi.append(el('p', 'Pokok rujukan:', 'margin-bottom:0'), ...t.poin.map(x => el('p', '• ' + x, 'margin:.3rem 0')));
    if (t.kgk) sumber('Katekismus Gereja Katolik', t.kgk);
    if (t.kanon) sumber('Kitab Hukum Kanonik', t.kanon);
    if (t.dokumen) {
      isi.append(el('p', 'Dokumen terkait:', 'margin-bottom:0'));
      for (const j of t.dokumen) {
        const d = katalog.get(j);
        isi.append(d?.tautan ? tautan(`${j} ↗`, d.tautan) : el('span', j + ' ', 'margin:.2rem .4rem'));
      }
    }
    isi.append(el('p', 'Ringkasan disusun dengan bantuan AI dan belum diperiksa resmi. Ajaran lengkapnya ada di sumber.', 'font-size:.8rem;opacity:.75'));
    wadah.replaceChildren(btn('‹ Kembali', daftar), isi);
    scrollTo(0, 0);
  }

  const buka = () => muat().then(daftar).catch(() => {});
  tab.addEventListener('click', buka);
  cari.addEventListener('input', () => { if (topik) daftar(); });
})();
