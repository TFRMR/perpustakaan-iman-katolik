// Di komputer sendiri pakai data lengkap, di internet pakai data publik
const DATA = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'data-lokal/' : 'data/';
const $ = id => document.getElementById(id);
const ambil = async url => {
  const r = await fetch(DATA + url);
  if (!r.ok) throw new Error(url + ' tidak ditemukan');
  return r.json();
};
let daftar = [];

function baris(tag, teks, nomor) {
  const el = document.createElement(tag);
  if (nomor !== undefined) {
    const s = document.createElement('sup');
    s.textContent = nomor;
    el.append(s);
  }
  el.append(teks);
  return el;
}

async function tampil() {
  const kitab = await ambil(`kitab/${$('kitab').value}.json`);
  const pasal = kitab.chapters.find(c => String(c.chapter) === $('pasal').value);
  $('isi').replaceChildren(baris('h2', `${kitab.name} ${pasal.chapter}`));
  for (const v of pasal.verses) {
    if (v.heading) $('isi').append(baris('h3', v.heading));
    $('isi').append(baris('p', v.text, v.verse));
  }
  localStorage.setItem('pik-posisi', JSON.stringify([$('kitab').value, $('pasal').value]));
}

function isiPasal() {
  const k = daftar.find(b => String(b.id) === $('kitab').value);
  $('pasal').replaceChildren(...k.chapters.map(n => new Option('Pasal ' + n, n)));
}

$('kitab').onchange = () => { isiPasal(); tampil(); };
$('pasal').onchange = tampil;

$('cari').onsubmit = async e => {
  e.preventDefault();
  const q = $('kata').value.trim().toLowerCase();
  if (q.length < 3) return;
  $('isi').textContent = 'Mencari…';
  const hasil = [];
  for (const b of daftar) {
    const kitab = await ambil(`kitab/${b.id}.json`);
    for (const c of kitab.chapters)
      for (const v of c.verses)
        if (v.text.toLowerCase().includes(q))
          hasil.push(baris('p', v.text, `${b.name} ${c.chapter}:${v.verse}`));
  }
  $('isi').replaceChildren(baris('h2', `${hasil.length} hasil`), ...hasil.slice(0, 200));
};

$('tema').onclick = () => {
  const t = document.documentElement.dataset.tema === 'gelap' ? '' : 'gelap';
  document.documentElement.dataset.tema = t;
  localStorage.setItem('pik-tema', t);
};

// Unduh pelan-pelan di latar belakang, satu kitab per 1,5 detik
async function siapkanOffline() {
  if (!('serviceWorker' in navigator) || navigator.connection?.saveData) return;
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller)
    await new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
  for (const b of daftar) {
    const url = `${DATA}kitab/${b.id}.json`;
    if (await caches.match(url)) continue;
    await fetch(url).catch(() => {});
    await new Promise(ok => setTimeout(ok, 1500));
  }
}

(async () => {
  document.documentElement.dataset.tema = localStorage.getItem('pik-tema') || '';
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  daftar = await ambil('books.json');
  $('kitab').replaceChildren(...daftar.map(b => new Option(b.name, b.id)));
  const posisi = JSON.parse(localStorage.getItem('pik-posisi') || 'null');
  if (posisi) $('kitab').value = posisi[0];
  isiPasal();
  if (posisi) $('pasal').value = posisi[1];
  await tampil();
  siapkanOffline();
})().catch(e => $('isi').textContent = 'Gagal memuat: ' + e.message);
