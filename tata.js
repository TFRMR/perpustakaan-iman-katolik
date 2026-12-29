// Tata letak: cari di atas, liturgi dan ayat harian diringkas jadi satu baris
// Untuk kembali ke tampilan lama, hapus baris tata.js di index.html
(() => {
  const ruang = document.getElementById('ruang-kitab');
  const nav = ruang.querySelector('nav');
  const form = document.getElementById('cari');
  const kotak = ruang.firstElementChild;   // wadah buatan harian.js
  nav.prepend(form);
  if (kotak === nav) return;               // harian.js tidak terpasang

  const gaya = document.createElement('style');
  gaya.textContent = `
    header { padding-bottom: .5rem; }
    header::before { content: none; }
    header h1 { font-size: clamp(1.4rem, 5.5vw, 2rem); margin: 0 0 .4rem; }
    .tab, nav { margin-top: .7rem; }
    #hari-ini { margin-top: .7rem; padding: .35rem .8rem; border: 1px solid var(--garis); border-radius: 8px; }
    #hari-ini summary { font: .85rem/1.5 'Lora', Georgia, serif; color: var(--redup);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #hari-ini[open] { font-size: .9rem; }
    #hari-ini h3 { margin: .5rem 0; font-size: 1.15rem; }
    #hari-ini p { margin: .5rem 0; line-height: 1.6; }
  `;
  document.head.append(gaya);

  const lipat = document.createElement('details');
  lipat.id = 'hari-ini';
  const judul = document.createElement('summary');
  judul.textContent = 'Hari ini: bacaan liturgi dan ayat pilihan';
  lipat.append(judul, kotak);
  nav.after(lipat);
  form.addEventListener('submit', () => { lipat.open = false; });

  const d = new Date();
  const hariIni = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  fetch('data/liturgi.json')
    .then(r => r.json())
    .then(data => {
      const h = data[hariIni];
      if (h) judul.textContent = `Hari ini · Injil ${h.bacaan.at(-1)} · ${h.nama}`;
    })
    .catch(() => {});
})();
