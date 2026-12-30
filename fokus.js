// Mode Baca Fokus (satu ayat per layar) dan Peta Bacaan, tersimpan di browser ini
(() => {
  const KUNCI = 'pik-baca';
  const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { return {}; } };
  const simpan = d => localStorage.setItem(KUNCI, JSON.stringify(d));
  const buat = (tag, teks, gaya) => {
    const e = document.createElement(tag);
    if (teks) e.textContent = teks;
    if (gaya) e.style.cssText = gaya;
    return e;
  };
  const tombol = (teks, aksi) => {
    const t = buat('button', teks);
    t.className = 'kecil';
    t.onclick = aksi;
    return t;
  };
  const tgl = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const tandai = kunci => { const d = baca(); d[kunci] ||= tgl(new Date()); simpan(d); };
  // Catatan per ayat: { "Kejadian 1": { "3": "2026-12-29" } }
  const objek = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  function catatAyat(nama, pasal, ayat) {
    const kunci = `${nama} ${pasal.chapter}`, semua = objek('pik-ayat');
    semua[kunci] ||= {};
    semua[kunci][ayat] ||= tgl(new Date());
    localStorage.setItem('pik-ayat', JSON.stringify(semua));
    if (pasal.verses.every(v => semua[kunci][v.verse])) tandai(kunci);
  }
  const isi = document.getElementById('isi');
  const pilihKitab = document.getElementById('kitab'), pilihPasal = document.getElementById('pasal');

  // ---------- Mode fokus ----------
  const layar = buat('div', '', 'position:fixed;inset:0;z-index:10;display:flex;flex-direction:column;padding:1rem;background:#081a13;color:#ece5cf;touch-action:pan-y');
  const kepala = buat('small', '', 'text-align:center;color:#d9b25a');
  const tengah = buat('div', '', 'flex:1;overflow:auto;display:flex;text-align:center');
  const ayatEl = buat('p', '', 'margin:auto;max-width:36rem;font-size:clamp(1.3rem,5vw,2rem);line-height:1.7');
  const bawah = buat('div', '', 'display:flex;justify-content:center;gap:.6rem');
  tengah.append(ayatEl);
  layar.append(kepala, tengah, bawah);
  layar.hidden = true;
  layar.style.display = 'none';
  document.body.append(layar);

  let kitab, p = 0, a = 0;
  // Penanda lanjutan hanya berpindah ke ayat yang BELUM dibaca, jadi membaca ulang tidak menggesernya
  const terbaca = (pasal, v) => !!objek('pik-ayat')[`${kitab.name} ${pasal.chapter}`]?.[v.verse];
  function simpanPenanda() {
    const pasal = kitab.chapters[p], v = pasal.verses[a];
    if (v && !terbaca(pasal, v)) localStorage.setItem('pik-fokus', JSON.stringify({ k: kitab.id, p: pasal.chapter, a }));
  }
  function gambarAyat() {
    simpanPenanda();
    const pasal = kitab.chapters[p];
    if (a >= pasal.verses.length) {
      kepala.textContent = `${kitab.name} ${pasal.chapter}`;
      ayatEl.textContent = p < kitab.chapters.length - 1 ? 'Pasal selesai. Lanjut ke pasal berikutnya?' : 'Kitab selesai. Syukur kepada Allah.';
      return;
    }
    const v = pasal.verses[a];
    kepala.textContent = `${kitab.name} ${pasal.chapter}:${v.verse} · ${a + 1}/${pasal.verses.length}`;
    ayatEl.textContent = v.text;
  }
  // Ayat yang ditinggalkan lewat Lanjut atau Kembali dianggap sudah dibaca
  function sudahDibaca() {
    const v = kitab.chapters[p].verses[a];
    if (v) catatAyat(kitab.name, kitab.chapters[p], v.verse);
  }
  function maju() {
    sudahDibaca();
    if (a < kitab.chapters[p].verses.length) a++;
    else if (p < kitab.chapters.length - 1) { p++; a = 0; }
    else return tutup();
    gambarAyat();
  }
  function mundur() {
    sudahDibaca();
    if (a > 0) a--;
    else if (p > 0) { p--; a = kitab.chapters[p].verses.length - 1; }
    gambarAyat();
  }
  let pilihanBaru = false;
  for (const el of [pilihKitab, pilihPasal]) el.addEventListener('change', e => { if (e.isTrusted) pilihanBaru = true; });
  async function mulai(tujuan) {
    const penanda = objek('pik-fokus');
    const lanjut = !tujuan?.k && !pilihanBaru && penanda.k;
    const asal = tujuan?.k ? tujuan : lanjut ? penanda : { k: pilihKitab.value, p: pilihPasal.value };
    try { kitab = await ambil(`kitab/${asal.k}.json`); } catch (e) { return alert('Kitab belum bisa dimuat'); }
    pilihanBaru = false;
    p = Math.max(0, kitab.chapters.findIndex(c => String(c.chapter) === String(asal.p)));
    const ayat = kitab.chapters[p].verses;
    const mulaiDari = lanjut ? Math.min(penanda.a, ayat.length - 1) : 0;
    a = ayat.findIndex((v, i) => i >= mulaiDari && !terbaca(kitab.chapters[p], v));
    if (a < 0) a = lanjut ? mulaiDari : 0;
    layar.hidden = false;
    layar.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    gambarAyat();
  }
  function tutup() {
    layar.hidden = true;
    layar.style.display = 'none';
    document.body.style.overflow = '';
    pilihKitab.value = kitab.id;
    pilihKitab.dispatchEvent(new Event('change'));
    pilihPasal.value = kitab.chapters[p].chapter;
    pilihPasal.dispatchEvent(new Event('change'));
  }
  bawah.append(tombol('‹ Kembali', mundur), tombol('Tutup', tutup), tombol('Lanjut ›', maju));

  document.addEventListener('keydown', e => {
    if (layar.hidden) return;
    if ([' ', 'ArrowRight', 'ArrowLeft', 'Escape', 'Enter'].includes(e.key)) e.preventDefault();
    if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') maju();
    else if (e.key === 'ArrowLeft') mundur();
    else if (e.key === 'Escape') tutup();
  });
  let x0 = null;
  tengah.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  tengah.addEventListener('touchend', e => {
    if (x0 === null) return;
    const geser = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (geser < -50) maju();
    else if (geser > 50) mundur();
  });

  // ---------- Peta bacaan ----------
  const peta = buat('div');
  peta.hidden = true;

  function runtun(tanggal) {
    const hari = new Set(tanggal);
    const d = new Date();
    if (!hari.has(tgl(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (hari.has(tgl(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // Jumlah ayat tiap pasal, dihitung sekali
  let jumlahAyat;
  async function hitung() {
    if (jumlahAyat) return;
    const hasil = {};
    for (const b of daftar)
      for (const c of (await ambil(`kitab/${b.id}.json`)).chapters) hasil[`${b.name} ${c.chapter}`] = c.verses.length;
    jumlahAyat = hasil;
  }
  const persen = (a, b) => (b ? Math.floor(a / b * 10000) / 100 : 0) + '%';

  // ---------- Cadangan semua data pribadi ----------
  async function cadangkan() {
    const data = JSON.stringify({ aplikasi: 'pik', jurnal: objek('pik-jurnal'), baca: baca(), ayat: objek('pik-ayat'), fokus: objek('pik-fokus') });
    const nama = `cadangan-perpustakaan-${tgl(new Date())}.json`;
    if (window.showSaveFilePicker) {   // bisa memilih folder sendiri
      try {
        const berkas = await showSaveFilePicker({ suggestedName: nama, types: [{ accept: { 'application/json': ['.json'] } }] });
        const tulis = await berkas.createWritable();
        await tulis.write(data);
        await tulis.close();
      } catch (e) { if (e.name !== 'AbortError') alert('Gagal menyimpan'); }
      return;
    }
    const l = buat('a');
    l.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    l.download = nama;
    l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 1000);
  }

  // Pemulihan menggabungkan, tidak menghapus data yang sudah ada
  async function pulihkan(berkas) {
    try {
      const m = JSON.parse(await berkas.text());
      if (m.aplikasi !== 'pik') throw new Error();
      const b = baca(), y = objek('pik-ayat'), j = objek('pik-jurnal');
      for (const [k, v] of Object.entries(m.baca || {})) if (/^\d{4}-\d\d-\d\d$/.test(v)) b[k] ||= v;
      for (const [k, v] of Object.entries(m.ayat || {})) y[k] = { ...v, ...y[k] };
      for (const [k, v] of Object.entries(m.jurnal || {}))
        if (typeof v?.waktu === 'string' && (!j[k] || v.waktu > j[k].waktu)) j[k] = v;
      simpan(b);
      localStorage.setItem('pik-ayat', JSON.stringify(y));
      localStorage.setItem('pik-jurnal', JSON.stringify(j));
      if (m.fokus?.k && !objek('pik-fokus').k) localStorage.setItem('pik-fokus', JSON.stringify(m.fokus));
      alert('Data dipulihkan');
      location.reload();
    } catch (e) { alert('Berkas cadangan tidak bisa dibaca'); }
  }

  async function gambarPeta() {
    try { await hitung(); } catch (e) { peta.replaceChildren(buat('p', 'Data kitab belum bisa dimuat.')); return; }
    const ayat = objek('pik-ayat');
    const dibaca = k => Math.min(Object.keys(ayat[k] || {}).length, jumlahAyat[k]);
    let total = 0, sudah = 0;
    const info = buat('p', 'Ketuk kotak untuk melihat keterangan pasal.', 'position:sticky;top:0;padding:.3rem;background:var(--dasar,#0b2119)');
    const baris = daftar.map(b => {
      let t = 0, s = 0;
      const wadah = buat('div', '', 'margin:.5rem 0');
      const kotak = buat('div', '', 'display:flex;flex-wrap:wrap;gap:3px');
      for (const c of b.chapters) {
        const kunci = `${b.name} ${c}`, n = dibaca(kunci);
        t += jumlahAyat[kunci];
        s += n;
        const warna = n === jumlahAyat[kunci] ? '#d9b25a' : n ? 'rgba(217,178,90,.4)' : 'transparent';
        const k = buat('button', '', `width:14px;height:14px;padding:0;border-radius:3px;border:1px solid var(--garis,#999);background:${warna}`);
        k.title = `${kunci}: ${n}/${jumlahAyat[kunci]} ayat`;
        k.setAttribute('aria-label', k.title);
        k.onclick = () => { info.textContent = k.title; };
        kotak.append(k);
      }
      total += t;
      sudah += s;
      wadah.append(buat('small', `${b.name} · ${persen(s, t)}${s === t ? ' · Katam' : ''}`), kotak);
      return wadah;
    });
    const berkas = buat('input');
    berkas.type = 'file';
    berkas.accept = '.json';
    berkas.onchange = () => pulihkan(berkas.files[0]);
    const tanggal = [...Object.values(ayat).flatMap(x => Object.values(x))];
    peta.replaceChildren(
      buat('h3', total && sudah === total ? 'Katam. Syukur kepada Allah!' : `Sudah dibaca ${persen(sudah, total)}`),
      buat('p', `${sudah} dari ${total} ayat · runtun ${runtun(tanggal)} hari`),
      tombol('Simpan cadangan', cadangkan), buat('p', 'Pulihkan dari cadangan:'), berkas, info, ...baris);
  }

  // ---------- Tombol kecil di halaman ----------
  const deret = buat('div', '', 'display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.7rem');
  const tombolPeta = tombol('Peta Bacaan', () => {
    peta.hidden = !peta.hidden;
    if (!peta.hidden) gambarPeta();
  });
  deret.append(tombol('Mode Fokus', () => mulai()));
  const jurnal = [...document.querySelectorAll('#ruang-kitab button')].find(t => t.textContent === 'Jurnal Saya');
  if (jurnal) { jurnal.style.marginTop = ''; jurnal.before(deret); deret.append(jurnal); }
  else isi.before(deret);
  deret.append(tombolPeta);
  deret.after(peta);
  navigator.storage?.persist?.();   // minta browser tidak membuang data otomatis
})();
