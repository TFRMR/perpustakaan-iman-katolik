// Jurnal dan highlight: tersimpan hanya di browser ini, bisa diekspor dan diimpor
(() => {
  const KUNCI = 'pik-jurnal';
  const WARNA = { emas: 'rgba(217,178,90,.35)', hijau: 'rgba(79,154,107,.4)', biru: 'rgba(84,140,190,.4)', merah: 'rgba(179,65,58,.4)' };
  const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { return {}; } };
  const simpan = data => localStorage.setItem(KUNCI, JSON.stringify(data));
  const buat = (tag, teks, kelas) => {
    const e = document.createElement(tag);
    if (teks) e.textContent = teks;
    if (kelas) e.className = kelas;
    return e;
  };
  const tombol = (teks, aksi) => {
    const t = buat('button', teks, 'kecil');
    t.onclick = aksi;
    return t;
  };
  const isi = document.getElementById('isi');

  // Rujukan sebuah paragraf ayat, baik di tampilan pasal maupun hasil cari
  function rujukan(p) {
    const s = p.querySelector('sup')?.textContent;
    if (!s) return null;
    if (s.includes(':')) return s;
    const judul = isi.querySelector('h2')?.textContent;
    return judul ? `${judul}:${s}` : null;
  }

  function warnai() {
    const data = baca();
    for (const p of isi.querySelectorAll('p')) {
      const ref = rujukan(p);
      if (!ref) continue;
      const d = data[ref];
      p.style.background = WARNA[d?.warna] || '';
      p.style.borderLeft = d?.catatan ? '3px solid #d9b25a' : '';
      p.style.cursor = 'pointer';
      p.title = d?.catatan || 'Klik untuk menandai atau mencatat';
    }
  }
  new MutationObserver(warnai).observe(isi, { childList: true });

  // Panel di bawah layar
  const panel = buat('div');
  panel.hidden = true;
  panel.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-width:42rem;margin:auto;padding:1rem;background:#0f2a20;color:#ece5cf;border-top:2px solid #d9b25a;z-index:5';
  document.body.append(panel);

  function buka(ref, teks) {
    const lama = baca()[ref] || {};
    let warna = lama.warna || '';
    const catatan = buat('textarea');
    catatan.value = lama.catatan || '';
    catatan.placeholder = 'Tulis refleksi singkat…';
    catatan.style.cssText = 'width:100%;min-height:5rem;font:inherit;margin:.5rem 0';
    const pilihan = Object.keys(WARNA).concat('tanpa').map(w => {
      const t = tombol(w, () => {
        warna = w === 'tanpa' ? '' : w;
        pilihan.forEach(x => x.style.outline = '');
        t.style.outline = '2px solid #fff';
      });
      t.style.background = WARNA[w] || '';
      if (w === warna) t.style.outline = '2px solid #fff';
      return t;
    });
    panel.replaceChildren(buat('strong', ref), buat('div'), ...pilihan, catatan,
      tombol('Simpan', () => {
        const data = baca();
        if (warna || catatan.value.trim()) data[ref] = { warna, catatan: catatan.value.trim(), teks, waktu: new Date().toISOString() };
        else delete data[ref];
        simpan(data);
        panel.hidden = true;
        warnai();
      }),
      tombol('Salin ayat', () => navigator.clipboard.writeText(`_"${teks}"_\n\n*${ref}*`)),
      tombol('Tutup', () => { panel.hidden = true; }));
    panel.hidden = false;
  }

  isi.addEventListener('click', e => {
    if (e.target.closest('button') || String(getSelection())) return;
    const p = e.target.closest('p');
    const ref = p && rujukan(p);
    if (!ref) return;
    const salinan = p.cloneNode(true);
    salinan.querySelector('sup').remove();
    buka(ref, salinan.textContent.trim());
  });

  // Halaman "Jurnal Saya"
  const daftarJurnal = buat('div');
  daftarJurnal.hidden = true;

  function unduh(nama, teks) {
    const a = buat('a');
    a.href = URL.createObjectURL(new Blob([teks], { type: 'text/plain' }));
    a.download = nama;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function gambar() {
    const entri = Object.entries(baca()).sort((a, b) => b[1].waktu.localeCompare(a[1].waktu));
    const berkas = buat('input');
    berkas.type = 'file';
    berkas.accept = '.json';
    berkas.onchange = async () => {
      try {
        const masuk = JSON.parse(await berkas.files[0].text()), data = baca();
        for (const [ref, d] of Object.entries(masuk))
          if (typeof d?.waktu === 'string' && (!data[ref] || d.waktu > data[ref].waktu))
            data[ref] = { warna: WARNA[d.warna] ? d.warna : '', catatan: String(d.catatan || ''), teks: String(d.teks || ''), waktu: d.waktu };
        simpan(data);
        gambar();
        warnai();
      } catch (e) { alert('Berkas tidak bisa dibaca'); }
    };
    daftarJurnal.replaceChildren(
      buat('h2', `${entri.length} catatan`),
      tombol('Ekspor JSON', () => unduh('jurnal-iman.json', JSON.stringify(baca(), null, 1))),
      tombol('Ekspor TXT', () => unduh('jurnal-iman.txt', entri.map(([r, d]) => `${r}\n"${d.teks}"\n${d.catatan}\n`).join('\n'))),
      buat('p', 'Impor dari berkas JSON:'), berkas,
      ...entri.map(([ref, d]) => {
        const k = buat('div');
        const p = buat('p', d.teks);
        p.style.background = WARNA[d.warna] || '';
        k.append(buat('h3', ref), p, buat('p', d.catatan), tombol('Ubah', () => buka(ref, d.teks)), ' ',
          tombol('Hapus', () => {
            if (!confirm(`Hapus catatan ${ref}?`)) return;
            const data = baca();
            delete data[ref];
            simpan(data);
            gambar();
            warnai();
          }));
        return k;
      }));
  }

  const buka_jurnal = tombol('Jurnal Saya', () => {
    daftarJurnal.hidden = !daftarJurnal.hidden;
    isi.hidden = !daftarJurnal.hidden;
    buka_jurnal.textContent = daftarJurnal.hidden ? 'Jurnal Saya' : 'Kembali membaca';
    if (!daftarJurnal.hidden) gambar();
  });
  buka_jurnal.style.marginTop = '1rem';
  isi.before(buka_jurnal, daftarJurnal);
  warnai();
})();
