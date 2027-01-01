// Katalog Dokumen Gereja dan pembaca dokumen
(() => {
  const el = (tag, teks, kelas) => {
    const e = document.createElement(tag);
    if (teks) e.textContent = teks;
    if (kelas) e.className = kelas;
    return e;
  };
  const q = id => document.getElementById(id);
  const muat = async url => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ' tidak ditemukan');
    return r.json();
  };

  function pilihRuang(nama) {
    for (const r of ['kitab', 'dokumen']) {
      q('ruang-' + r).hidden = r !== nama;
      q('tab-' + r).setAttribute('aria-pressed', r === nama);
    }
  }
  q('tab-kitab').onclick = () => pilihRuang('kitab');
  q('tab-dokumen').onclick = () => pilihRuang('dokumen');

  async function buka(dok) {
    try {
      const isi = await muat('data/dokumen/' + dok.berkas);
      const kembali = el('button', 'Kembali ke daftar', 'kecil');
      kembali.onclick = () => { q('pembaca').hidden = true; q('katalog').hidden = false; };
      const cari = el('input');
      cari.id = 'cari-isi';
      cari.type = 'search';
      cari.placeholder = 'Cari kata atau nomor di dokumen ini';
      const bagian = isi.bagian.map(b => {
        const p = el('p', `${b.no}. ${b.teks} `);
        const salin = el('button', 'Salin', 'kecil');
        salin.onclick = async () => {
          await navigator.clipboard.writeText(`"${b.teks}" (${isi.judul}, no. ${b.no})`);
          salin.textContent = 'Tersalin';
        };
        p.append(salin);
        return { p, no: String(b.no), teks: b.teks.toLowerCase() };
      });
      cari.oninput = () => {
        const k = cari.value.trim().toLowerCase();
        for (const b of bagian)
          b.p.hidden = k !== '' && (/^\d+$/.test(k) ? b.no !== k : !b.teks.includes(k));
      };
      q('pembaca').replaceChildren(kembali, el('h2', isi.judul), cari, ...bagian.map(b => b.p));
      q('katalog').hidden = true;
      q('pembaca').hidden = false;
    } catch (e) {
      alert('Gagal membuka: ' + e.message);
    }
  }

  function baris(dok) {
    const div = el('div', '', 'dok');
    const nama = el('span', dok.judul);
    if (dok.ket) nama.append(el('small', dok.ket));
    if (dok.ringkasan) nama.append(el('small', dok.ringkasan));
    if (dok.pokok) {   // ringkasan lokal, bisa dibaca offline
      const det = el('details');
      det.append(el('summary', 'Pokok isi'), ...dok.pokok.map(x => el('small', '• ' + x)));
      nama.append(det);
    }
    if (dok.pengantar) {
      const w = el('a', `Wikipedia${dok.pengantar.includes('//en.') ? ' Inggris' : ''} (bukan sumber resmi)`);
      w.href = dok.pengantar; w.target = '_blank'; w.rel = 'noopener';
      w.style.cssText = 'display:block;font-size:.75rem;opacity:.75';
      nama.append(w);
    }
    div.append(nama);
        if (dok.judul === 'Alkitab Katolik') {
      const b = el('button', 'Ada di tab Kitab Suci', 'kecil');
      b.onclick = () => { pilihRuang('kitab'); scrollTo(0, 0); };
      div.append(b);
    } else if (dok.berkas) {
      const b = el('button', 'Baca', 'kecil');
      b.onclick = () => buka(dok);
      div.append(b);
    } else if (dok.tautan?.startsWith('https://')) {
      const a = el('a', dok.label || 'Sumber resmi');
      a.href = dok.tautan;
      a.target = '_blank';
      a.rel = 'noopener';
      div.append(a);
    } else {
      div.append(el('small', 'Tautan belum ada'));
    }
    return div;
  }

  let katalog = [];
  function gambar() {
    const k = q('cari-dok').value.trim().toLowerCase();
    const hasil = [];
    for (const kat of katalog) {
      const cocok = kat.isi.filter(d => `${d.judul} ${d.ket || ''} ${d.ringkasan || ''} ${d.kelompok || ''} ${kat.kategori}`.toLowerCase().includes(k));
      if (!cocok.length) continue;
      const det = el('details');
      det.open = k !== '';
      det.append(el('summary', kat.kategori));
      let kelompok;
      for (const d of cocok) {
        if (d.kelompok && d.kelompok !== kelompok) det.append(el('h4', kelompok = d.kelompok));
        det.append(baris(d));
      }
      hasil.push(det);
    }
    q('daftar-dok').replaceChildren(...(hasil.length ? hasil : [el('p', 'Tidak ada judul yang cocok.')]));
  }
  q('cari-dok').oninput = gambar;

  muat('data/dokumen.json')
    .then(d => { katalog = d; gambar(); })
    .catch(e => q('daftar-dok').textContent = 'Gagal memuat: ' + e.message);
})();
