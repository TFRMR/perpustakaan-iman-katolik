const CACHE = 'pik-v45';
const INTI = ['./', 'index.html', 'style.css', 'app.js', 'katalog.js', 'cari.js', 'harian.js', 'jurnal.js', 'ayat.js', 'alamat.js', 'petunjuk.js', 'tombol.js', 'indeks.js', 'data/indeks.json', 'radio.js', 'app-mode.js', 'manifest.json', 'ikon-192.png', 'ikon-512.png', 'komunitas.js', 'config.js', 'fokus.js', 'tata.js',
  'data/dokumen.json', 'data/kamus.json', 'data/liturgi.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(INTI.map(u => c.add(u).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('pik-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Tampilkan dari simpanan, lalu perbarui diam-diam
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const ada = await c.match(e.request);
    const baru = fetch(e.request).then(async r => {
      if (r.ok) await c.put(e.request, r.clone());
      return r;
    });
    if (ada) { e.waitUntil(baru.catch(() => {})); return ada; }
    return baru;
  }));
});
