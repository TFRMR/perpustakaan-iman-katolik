// Petunjuk geser, hanya sampai pengguna menggeser pertama kali
(() => {
  const KUNCI = 'pik-petunjuk';
  if (localStorage.getItem(KUNCI)) return;
  const gaya = document.createElement('style');
  gaya.textContent = `
    #petunjuk-geser { position: fixed; left: 0; right: 0; bottom: calc(70px + env(safe-area-inset-bottom, 0px)); z-index: 12;
      text-align: center; pointer-events: none; color: #d9b25a; font: .9rem/1.4 'Lora', Georgia, serif; text-shadow: 0 1px 4px #000; }
    #petunjuk-geser span { display: block; font-size: 1.8rem; line-height: 1; animation: pik-ayun 1.4s ease-in-out infinite; }
    @keyframes pik-ayun { 0%, 100% { transform: translateY(6px); } 50% { transform: translateY(-8px); } }
    @media (prefers-reduced-motion: reduce) { #petunjuk-geser span { animation: none; } }
  `;
  document.head.append(gaya);

  let petunjuk;
  document.addEventListener('pik-slide', () => {
    if (petunjuk || localStorage.getItem(KUNCI)) return;
    const layar = document.getElementById('pik-layar');
    if (!layar) return;
    petunjuk = document.createElement('div');
    petunjuk.id = 'petunjuk-geser';
    const panah = document.createElement('span');
    panah.textContent = '︿';
    const sentuh = matchMedia('(pointer: coarse)').matches;
    petunjuk.append(panah, sentuh ? 'Geser ke atas untuk ayat berikutnya' : 'Gulir ke bawah untuk ayat berikutnya');
    if (!sentuh) panah.textContent = '﹀';
    document.body.append(petunjuk);

    setTimeout(() => {   // tunggu layar selesai menuju posisi awal
      const awal = layar.scrollTop;
      const cek = setInterval(() => {
        const tertutup = layar.style.display === 'none';
        petunjuk.hidden = tertutup;
        if (!tertutup && Math.abs(layar.scrollTop - awal) > 80) {
          localStorage.setItem(KUNCI, '1');
          petunjuk.remove();
          clearInterval(cek);
        }
      }, 300);
    }, 500);
  });
})();
