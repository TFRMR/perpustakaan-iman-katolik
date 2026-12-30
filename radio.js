// Alkitab Radio: membacakan ayat di layar geser, lalu pindah sendiri (suara bawaan perangkat)
(() => {
  if (!('speechSynthesis' in window)) return;
  const suara = window.speechSynthesis;
  const kotak = document.createElement('div');
  kotak.style.cssText = 'position:fixed;right:.6rem;bottom:calc(68px + env(safe-area-inset-bottom, 0px));z-index:13;display:none;flex-direction:column;gap:.4rem';
  const buat = teks => {
    const b = document.createElement('button');
    b.className = 'kecil';
    b.textContent = teks;
    b.style.cssText = 'background:#0f2a20;color:#d9b25a;border-radius:99px;min-width:3rem;padding:.5rem';
    kotak.append(b);
    return b;
  };
  const tombolSuara = buat('🗣'), tombolLaju = buat('1×'), tombol = buat('🔊');
  tombolSuara.setAttribute('aria-label', 'Ganti suara');
  tombol.setAttribute('aria-label', 'Dengarkan');
  document.body.append(kotak);

  let aktif = false, dibacakan = null, calon = null, selesai = false, giliran = 0, kunciLayar;
  let laju = Number(localStorage.getItem('pik-laju')) || 1;
  tombolLaju.textContent = laju + '×';
  // Tiap suara Indonesia tersedia dalam nada biasa dan nada berat
  let nomorSuara = Number(localStorage.getItem('pik-suara')) || 0;
  function pilihanSuara() {
    const id = suara.getVoices().filter(v => v.lang.toLowerCase().replace('_', '-').startsWith('id'));
    return (id.length ? id : [null]).flatMap(v => [{ v, nada: 1 }, { v, nada: 0.6 }]);
  }
  const layar = () => document.getElementById('pik-layar');
  const tampak = () => {
    const l = layar();
    return l && l.style.display !== 'none' && l.clientHeight >= 0 ? l : null;
  };
  const sekarang = l => l.querySelectorAll('section')[Math.round(l.scrollTop / (l.clientHeight || 1))];

  function ucapkan(sec) {
    const nomor = ++giliran;
    suara.cancel();
    dibacakan = sec;
    selesai = false;
    if (!sec?.dataset.ayat) return;   // layar penutup pasal: tunggu kelompok berikutnya
    const ref = `${sec.dataset.pasal.replace(/ (\S+)$/, ' pasal $1')} ayat ${sec.dataset.ayat}. `;
    const teks = ref + sec.querySelector('p').textContent;
    // Dipotong per kalimat karena sebagian browser memutus ucapan yang panjang
    const potongan = teks.match(/[^.!?;:]+[.!?;:]*/g) || [teks];
    const semua = pilihanSuara(), pilihan = semua[nomorSuara % semua.length];
    potongan.forEach((bagian, i) => {
      const u = new SpeechSynthesisUtterance(bagian.trim());
      u.lang = 'id-ID';
      u.rate = laju;
      if (pilihan.v) u.voice = pilihan.v;
      u.pitch = pilihan.nada;
      if (i === potongan.length - 1) u.onend = () => { if (nomor === giliran) selesai = true; };
      suara.speak(u);
    });
  }

  function berhenti() {
    aktif = false;
    giliran++;
    suara.cancel();
    dibacakan = calon = null;
    tombol.textContent = '🔊';
    kunciLayar?.release().catch(() => {});
    kunciLayar = null;
  }

  tombol.onclick = async () => {
    if (aktif) return berhenti();
    const l = tampak();
    if (!l) return;
    const daftarSuara = suara.getVoices();
    if (daftarSuara.length && !daftarSuara.some(v => v.lang.toLowerCase().startsWith('id')))
      alert('Perangkat ini belum punya suara bahasa Indonesia, jadi logatnya bisa aneh. Pasang di pengaturan Text-to-speech.');
    aktif = true;
    tombol.textContent = '⏸';
    ucapkan(sekarang(l));   // harus langsung dari sentuhan, khususnya di iPhone
    try { kunciLayar = await navigator.wakeLock?.request('screen'); } catch (e) { /* layar boleh mati */ }
  };
  tombolLaju.onclick = () => {
    laju = laju === 1 ? 1.2 : laju === 1.2 ? 0.8 : 1;
    localStorage.setItem('pik-laju', laju);
    tombolLaju.textContent = laju + '×';
    if (aktif) ucapkan(dibacakan);
  };

  tombolSuara.onclick = () => {
    const semua = pilihanSuara();
    nomorSuara = (nomorSuara + 1) % semua.length;
    localStorage.setItem('pik-suara', nomorSuara);
    tombolSuara.textContent = `🗣 ${nomorSuara + 1}/${semua.length}`;
    if (aktif) ucapkan(dibacakan);
    else {   // contoh singkat supaya bisa memilih
      const u = new SpeechSynthesisUtterance('Damai sejahtera bagi kamu.');
      const p = semua[nomorSuara];
      u.lang = 'id-ID';
      u.rate = laju;
      u.pitch = p.nada;
      if (p.v) u.voice = p.v;
      suara.cancel();
      suara.speak(u);
    }
  };

  setInterval(() => {
    const l = tampak();
    kotak.style.display = l ? 'flex' : 'none';
    if (!aktif) return;
    if (!l) return berhenti();
    const sec = sekarang(l);
    if (sec !== dibacakan) {          // digeser: tunggu sampai posisinya tenang
      if (sec === calon) ucapkan(sec);
      else calon = sec;
    } else if (selesai) {
      selesai = false;
      sec.nextElementSibling?.scrollIntoView({ behavior: 'smooth' });
    }
  }, 600);
})();
