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
  const tombolLaju = buat('1×'), tombol = buat('🔊');
  tombol.setAttribute('aria-label', 'Dengarkan');
  // Rujukan (kitab, bab, ayat) tidak dibacakan, kecuali tombol ini dinyalakan
  const tombolRujukan = buat('1:1');
  kotak.prepend(tombolRujukan);
  let bacaRujukan = localStorage.getItem('pik-rujukan') === '1';
  // Acak: rujukan dibacakan. Urut (Lanjutkan / Mode Fokus): tidak. Pilihan tiap mode diingat sendiri.
  let kunciRujukan = 'pik-rujukan';
  function sesuaikan() {
    const ayat = document.querySelector('#pik-layar section[data-ayat]');
    if (!ayat) return;
    const acak = !ayat.dataset.kitab;   // hanya ayat urut yang membawa nomor kitab
    kunciRujukan = acak ? 'pik-rujukan-acak' : 'pik-rujukan';
    bacaRujukan = (localStorage.getItem(kunciRujukan) ?? (acak ? '1' : '0')) === '1';
    tandaiRujukan();
  }
  function tandaiRujukan() {
    tombolRujukan.style.textDecoration = bacaRujukan ? 'none' : 'line-through';
    tombolRujukan.style.opacity = bacaRujukan ? '1' : '.65';
    const ket = bacaRujukan ? 'Bab dan ayat dibacakan' : 'Bab dan ayat tidak dibacakan';
    tombolRujukan.title = ket;
    tombolRujukan.setAttribute('aria-label', ket);
  }
  tandaiRujukan();
  tombolRujukan.onclick = () => {
    bacaRujukan = !bacaRujukan;
    localStorage.setItem(kunciRujukan, bacaRujukan ? '1' : '0');
    tandaiRujukan();
  };
  document.body.append(kotak);

  let aktif = false, dibacakan = null, calon = null, selesai = false, giliran = 0, kunciLayar;
  let laju = Number(localStorage.getItem('pik-laju')) || 1;
  tombolLaju.textContent = laju + '×';
  const layar = () => document.getElementById('pik-layar');
  const tampak = () => {
    const l = layar();
    return l && l.style.display !== 'none' && l.clientHeight >= 0 ? l : null;
  };
  const sekarang = l => l.querySelectorAll('section')[Math.round(l.scrollTop / (l.clientHeight || 1))];

  function ucapkan(sec) {
    sesuaikan();
    const nomor = ++giliran;
    suara.cancel();
    dibacakan = sec;
    selesai = false;
    if (!sec?.dataset.ayat) return;   // layar penutup pasal: tunggu kelompok berikutnya
    const ref = `${sec.dataset.pasal.replace(/ (\S+)$/, ' bab $1')} ayat ${sec.dataset.ayat}. `;
    const teks = (bacaRujukan ? ref : '') + sec.querySelector('p').textContent;
    // Dipotong per kalimat karena sebagian browser memutus ucapan yang panjang
    const potongan = teks.match(/[^.!?;:]+[.!?;:]*/g) || [teks];
    const pilihan = suara.getVoices().find(v => v.lang.toLowerCase().startsWith('id'));
    potongan.forEach((bagian, i) => {
      const u = new SpeechSynthesisUtterance(bagian.trim());
      u.lang = 'id-ID';
      u.rate = laju;
      if (pilihan) u.voice = pilihan;
      if (i === potongan.length - 1) u.onend = () => { if (nomor === giliran) sambung(); };
      suara.speak(u);
    });
  }

  let abaikanSampai = 0;
  function sambung() {
    const lanjut = dibacakan?.nextElementSibling;
    if (!lanjut) { selesai = true; return; }
    abaikanSampai = Date.now() + 1500;   // beri waktu layar bergeser
    lanjut.scrollIntoView({ behavior: 'smooth' });
    if (lanjut.dataset.ayat) ucapkan(lanjut);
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

  setInterval(() => {
    const l = tampak();
    kotak.style.display = l ? 'flex' : 'none';
    if (l) sesuaikan();
    if (!aktif) return;
    if (!l) return berhenti();
    const sec = sekarang(l);
    if (Date.now() < abaikanSampai) return;
    if (sec !== dibacakan) {          // digeser: tunggu sampai posisinya tenang
      if (sec === calon) ucapkan(sec);
      else calon = sec;
    } else if (selesai) {
      selesai = false;
      sec.nextElementSibling?.scrollIntoView({ behavior: 'smooth' });
    }
  }, 600);
})();
