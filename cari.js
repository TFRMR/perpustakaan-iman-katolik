// Pencarian pintar: rujukan ayat, peta cerita, sinonim, imbuhan, dan salah ketik
(() => {
  const rapikan = t => t.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/-/g, ' ').replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();

  // Kata umum yang tidak membantu pencarian
  const ABAIKAN = new Set('yang dan di ke dari itu ini ia dia kamu aku engkau mereka kita kami dengan untuk pada akan adalah oleh atau juga lalu maka sebab karena seorang orang si sang para tentang cerita kisah ayat'.split(' '));
  const SINGKAT = { kej: 'kejadian', kel: 'keluaran', mzm: 'mazmur', ams: 'amsal', yes: 'yesaya', sir: 'yesus bin sirakh', mat: 'matius', mrk: 'markus', luk: 'lukas', yoh: 'yohanes', kis: 'kisah para rasul', rm: 'roma', why: 'wahyu' };

  function jarak(a, b) {
    let lama = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const baru = [i];
      for (let j = 1; j <= b.length; j++)
        baru[j] = Math.min(lama[j] + 1, baru[j - 1] + 1, lama[j - 1] + (a[i - 1] !== b[j - 1]));
      lama = baru;
    }
    return lama[b.length];
  }

  let indeks, muatan, kamus = new Map(), kataAkar = new Map(), K;

  // Cari kata dasar; hanya diterima bila kata dasarnya memang ada di Alkitab
  function akar(w) {
    let bentuk = [w];
    const tambah = f => { if (f.length >= 3 && !bentuk.includes(f)) bentuk.push(f); };
    for (const pola of [/(lah|kah|pun)$/, /(nya|ku|mu)$/, /(kan|an|i)$/])
      for (const f of [...bentuk]) tambah(f.replace(pola, ''));
    for (let putaran = 0; putaran < 2; putaran++)
      for (const f of [...bentuk]) {
        const m = f.match(/^(meny|peny|meng|peng|mem|pem|men|pen|me|pe|ber|ter|per|di|ke|se)(.+)/);
        if (!m) continue;
        tambah(m[2]);
        const awal = { meny: 's', peny: 's', meng: 'k', peng: 'k', mem: 'p', pem: 'p', men: 't', pen: 't' }[m[1]];
        if (awal) tambah(awal + m[2]);
      }
    const sah = bentuk.filter(f => f === w || kamus.has(f));
    return sah.sort((a, b) => a.length - b.length)[0];
  }

  async function bangun() {
    const data = [];
    const km = await fetch('data/kamus.json');
    if (!km.ok) throw new Error('data/kamus.json tidak ditemukan');
    K = await km.json();
    for (const b of daftar) {
      const kitab = await ambil(`kitab/${b.id}.json`);
      for (const c of kitab.chapters)
        for (const v of c.verses) {
          const bersih = rapikan(v.text), isi = [...new Set(bersih.split(' '))];
          isi.forEach(k => kamus.set(k, (kamus.get(k) || 0) + 1));
          data.push({ b, pasal: c.chapter, ayat: v.verse, teks: v.text, bersih: ` ${bersih} `, isi });
        }
    }
    for (const k of kamus.keys()) {
      const a = akar(k);
      if (!kataAkar.has(a)) kataAkar.set(a, []);
      kataAkar.get(a).push(k);
    }
    indeks = data;
  }
  const siapkan = () => muatan ||= bangun().catch(e => { muatan = null; kamus.clear(); kataAkar.clear(); throw e; });

  // Satu kata ketikan menjadi banyak calon kata, masing-masing dengan bobot
  function perluas(q) {
    const calon = new Map();
    const pakai = (k, bobot) => { if (bobot > (calon.get(k) || 0)) calon.set(k, bobot); };
    const serumpun = (k, bobot) => (kataAkar.get(akar(k)) || []).forEach(x => pakai(x, bobot));
    if (kamus.has(q)) pakai(q, 1);
    serumpun(q, 0.8);
    for (const grup of K.sinonim)
      if (grup.includes(q) || grup.includes(akar(q)))
        grup.forEach(s => { if (kamus.has(s)) pakai(s, 0.6); serumpun(s, 0.55); });
    if ((kamus.get(q) || 0) < 3 && q.length >= 4) {   // kemungkinan salah ketik
      const batas = q.length >= 8 ? 2 : 1;
      for (const k of kamus.keys())
        if (Math.abs(k.length - q.length) <= batas && jarak(q, k) <= batas) pakai(k, 0.5);
    }
    return calon;
  }

  async function bukaPasal(b, pasal) {
    $('kitab').value = b.id;
    isiPasal();
    $('pasal').value = pasal;
    await tampil();
    scrollTo(0, 0);
  }

  function tombol(teks, b, pasal) {
    const t = baris('button', teks);
    t.onclick = () => bukaPasal(b, pasal);
    return t;
  }

  // "yoh 3:16" atau "mazmur 23"
  function rujukan(teks) {
    const m = teks.toLowerCase().trim().match(/^(.+?)\s*(\d+)(?:\s*[:.]\s*(\d+))?$/);
    if (!m) return null;
    const nama = SINGKAT[rapikan(m[1])] || rapikan(m[1]);
    if (nama.length < 3) return null;
    const b = daftar.find(x => rapikan(x.name) === nama) || daftar.find(x => rapikan(x.name).startsWith(nama));
    return b && b.chapters.map(String).includes(m[2]) ? { b, pasal: m[2], ayat: m[3] } : null;
  }

  let nomorCari = 0;
  $('cari').onsubmit = async e => {
    e.preventDefault();
    const ini = ++nomorCari;
    const asli = $('kata').value, frasa = rapikan(asli);
    if (frasa.length < 3) return;
    $('isi').textContent = 'Mencari… (pencarian pertama agak lama)';
    try {
      const r = rujukan(asli);
      if (r) {
        await bukaPasal(r.b, r.pasal);
        return;
      }
      await siapkan();
    } catch (err) {
      $('isi').textContent = 'Gagal mencari: ' + err.message;
      return;
    }
    if (ini !== nomorCari) return;

    let kata = [...new Set(frasa.split(' '))].filter(k => !ABAIKAN.has(k));
    if (!kata.length) kata = frasa.split(' ');
    const konsep = kata.map(perluas);

    // 1. Peta cerita
    const cerita = K.cerita.map(c => {
      const isi = new Set(rapikan(c[0] + ' ' + c[5]).split(' '));
      const kena = konsep.filter(calon => [...calon].some(([k, w]) => w > 0.5 && isi.has(k))).length
        || kata.filter(k => isi.has(k)).length;
      return { c, nilai: kena / kata.length, kena };
    }).filter(x => x.nilai >= 0.6 && (x.kena >= 2 || kata.length === 1))
      .sort((a, b) => b.nilai - a.nilai || b.kena - a.kena).slice(0, 3);

    // 2. Ayat, diberi nilai: kata langka lebih berbobot
    const bobot = konsep.map(calon => {
      let n = 0;
      for (const k of calon.keys()) n += kamus.get(k) || 0;
      return Math.log(1 + indeks.length / (1 + n));
    });
    const minimal = kata.length <= 2 ? kata.length : Math.ceil(kata.length * 0.6);
    const hasil = [];
    for (const a of indeks) {
      let kena = 0, nilai = 0;
      konsep.forEach((calon, i) => {
        let w = 0;
        for (const k of a.isi) w = Math.max(w, calon.get(k) || 0);
        if (w) { kena++; nilai += w * bobot[i]; }
      });
      const persis = a.bersih.includes(` ${frasa} `);
      if (persis || kena >= minimal) hasil.push({ a, nilai: nilai + (persis ? 100 : 0) + kena * 5 });
    }
    hasil.sort((x, y) => y.nilai - x.nilai);

    const tampilan = [];
    for (const { c } of cerita) {
      const b = daftar.find(x => x.name === c[1]);
      if (b) tampilan.push(baris('h3', `${c[0]} (${c[1]} ${c[2]}:${c[3]}–${c[4]})`), tombol('Baca kisahnya', b, c[2]));
    }
    tampilan.push(baris('h2', `${hasil.length} ayat`));
    for (const { a } of hasil.slice(0, 100))
      tampilan.push(baris('p', a.teks + ' ', `${a.b.name} ${a.pasal}:${a.ayat}`), tombol('Buka pasal', a.b, a.pasal));
    $('isi').replaceChildren(...tampilan);
  };
})();
