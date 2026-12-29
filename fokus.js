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
  function gambarAyat() {
    const pasal = kitab.chapters[p];
    if (a >= pasal.verses.length) {
      kepala.textContent = `${kitab.name} ${pasal.chapter}`;
      ayatEl.textContent = p < kitab.chapters.length - 1 ? 'Pasal selesai. Lanjut ke pasal berikutnya?' : 'Kitab selesai. Syukur kepada Allah.';
      tandai(`${kitab.name} ${pasal.chapter}`);
      return;
    }
    const v = pasal.verses[a];
    kepala.textContent = `${kitab.name} ${pasal.chapter}:${v.verse} · ${a + 1}/${pasal.verses.length}`;
    ayatEl.textContent = v.text;
  }
  function maju() {
    if (a < kitab.chapters[p].verses.length) a++;
    else if (p < kitab.chapters.length - 1) { p++; a = 0; }
    else return tutup();
    gambarAyat();
  }
  function mundur() {
    if (a > 0) a--;
    else if (p > 0) { p--; a = kitab.chapters[p].verses.length - 1; }
    gambarAyat();
  }
  async function mulai() {
    try { kitab = await ambil(`kitab/${pilihKitab.value}.json`); } catch (e) { return alert('Kitab belum bisa dimuat'); }
    p = Math.max(0, kitab.chapters.findIndex(c => String(c.chapter) === pilihPasal.value));
    a = 0;
    layar.hidden = false;
    layar.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    gambarAyat();
  }
  function tutup() {
    layar.hidden = true;
    layar.style.display = 'none';
    document.body.style.overflow = '';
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

  function runtun(data) {
    const hari = new Set(Object.values(data));
    const d = new Date();
    if (!hari.has(tgl(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (hari.has(tgl(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function gambarPeta() {
    const data = baca();
    const total = daftar.reduce((n, b) => n + b.chapters.length, 0);
    const selesai = daftar.reduce((n, b) => n + b.chapters.filter(c => data[`${b.name} ${c}`]).length, 0);
    const baris = daftar.map(b => {
      const jumlah = b.chapters.filter(c => data[`${b.name} ${c}`]).length;
      const wadah = buat('div', '', 'margin:.5rem 0');
      const kotak = buat('div', '', 'display:flex;flex-wrap:wrap;gap:3px');
      for (const c of b.chapters) {
        const kunci = `${b.name} ${c}`;
        const k = buat('button', '', `width:14px;height:14px;padding:0;border-radius:3px;border:1px solid var(--garis,#999);background:${data[kunci] ? '#d9b25a' : 'transparent'}`);
        k.title = kunci + (data[kunci] ? ` (dibaca ${data[kunci]})` : '');
        k.setAttribute('aria-label', k.title);
        k.onclick = () => {
          const d = baca();
          if (d[kunci]) { if (!confirm(`Hapus tanda ${kunci}?`)) return; delete d[kunci]; } else d[kunci] = tgl(new Date());
          simpan(d);
          gambarPeta();
        };
        kotak.append(k);
      }
      wadah.append(buat('small', `${b.name} · ${Math.round(jumlah / b.chapters.length * 100)}%`), kotak);
      return wadah;
    });
    const berkas = buat('input');
    berkas.type = 'file';
    berkas.accept = '.json';
    berkas.onchange = async () => {
      try {
        const masuk = JSON.parse(await berkas.files[0].text()), d = baca();
        for (const [k, v] of Object.entries(masuk)) if (/^\d{4}-\d\d-\d\d$/.test(v)) d[k] ||= v;
        simpan(d);
        gambarPeta();
      } catch (e) { alert('Berkas tidak bisa dibaca'); }
    };
    const ekspor = tombol('Ekspor peta', () => {
      const l = buat('a');
      l.href = URL.createObjectURL(new Blob([JSON.stringify(baca())], { type: 'application/json' }));
      l.download = 'peta-bacaan.json';
      l.click();
      setTimeout(() => URL.revokeObjectURL(l.href), 1000);
    });
    peta.replaceChildren(
      buat('p', `${selesai} dari ${total} pasal · runtun ${runtun(data)} hari`),
      ekspor, buat('p', 'Impor peta:'), berkas, ...baris);
  }

  // ---------- Tombol kecil di halaman ----------
  const deret = buat('div', '', 'display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.7rem');
  const tombolPeta = tombol('Peta Bacaan', () => {
    peta.hidden = !peta.hidden;
    if (!peta.hidden) gambarPeta();
  });
  const selesaiPasal = tombol('Tandai selesai', () => {
    const judul = isi.querySelector('h2')?.textContent;
    if (!daftar.some(b => b.chapters.some(c => `${b.name} ${c}` === judul))) return;
    tandai(judul);
    selesaiPasal.textContent = 'Sudah ditandai';
    if (!peta.hidden) gambarPeta();
  });
  new MutationObserver(() => { selesaiPasal.textContent = 'Tandai selesai'; }).observe(isi, { childList: true });
  deret.append(tombol('Mode Fokus', mulai));
  const jurnal = [...document.querySelectorAll('#ruang-kitab button')].find(t => t.textContent === 'Jurnal Saya');
  if (jurnal) { jurnal.style.marginTop = ''; jurnal.before(deret); deret.append(jurnal); }
  else isi.before(deret);
  deret.append(tombolPeta, selesaiPasal);
  deret.after(peta);
})();
