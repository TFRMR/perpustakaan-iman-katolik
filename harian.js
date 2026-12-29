// Ayat Harian dan Suasana Hati, lengkap dengan tombol salin untuk status WA
(() => {
  // Setiap rujukan: [kitab, pasal, ayat]
  const RASA = {
    Lelah: [['Matius', 11, 28], ['Yesaya', 40, 31], ['Yesaya', 40, 29], ['Galatia', 6, 9]],
    Takut: [['Yesaya', 41, 10], ['Yosua', 1, 9], ['2 Timotius', 1, 7], ['Yohanes', 14, 27]],
    Syukur: [['1 Tesalonika', 5, 18], ['Mazmur', 107, 1], ['Kolose', 3, 15], ['Mazmur', 118, 24]],
    Bingung: [['Amsal', 3, 5], ['Yakobus', 1, 5], ['Mazmur', 119, 105], ['Amsal', 3, 6]],
    Marah: [['Yakobus', 1, 19], ['Amsal', 15, 1], ['Efesus', 4, 26], ['Amsal', 16, 32]],
    Berharap: [['Yeremia', 29, 11], ['Roma', 15, 13], ['Ratapan', 3, 25], ['Ibrani', 11, 1]],
    Sedih: [['Matius', 5, 4], ['Mazmur', 34, 19], ['Wahyu', 21, 4], ['1 Petrus', 5, 7]]
  };
  const SEMUA = Object.values(RASA).flat();

  const buat = (tag, teks, kelas) => {
    const e = document.createElement(tag);
    if (teks) e.textContent = teks;
    if (kelas) e.className = kelas;
    return e;
  };
  const acak = list => list[Math.floor(Math.random() * list.length)];

  const kotak = buat('div');
  const pilihan = buat('div');
  const kartu = buat('div');
  pilihan.style.cssText = 'display:flex;flex-wrap:wrap;gap:.4rem;justify-content:center;margin-top:1.2rem';
  kartu.style.cssText = 'margin-top:1rem;padding:1rem 1.2rem;border:1px solid var(--garis, #999);border-radius:12px;background:var(--panel, transparent);text-align:center';
  kotak.append(pilihan, kartu);
  document.getElementById('ruang-kitab').prepend(kotak);

  async function tampilkan(judul, [nama, pasal, ayat], lagi) {
    const ref = `${nama} ${pasal}:${ayat}`;
    let teks;
    try {
      const b = (await ambil('books.json')).find(x => x.name === nama);
      if (b) {
        const kitab = await ambil(`kitab/${b.id}.json`);
        teks = kitab.chapters.find(c => c.chapter === pasal)?.verses.find(v => v.verse === ayat)?.text;
      }
    } catch (e) { /* data belum ada: tampilkan rujukannya saja */ }

    const salin = buat('button', 'Salin untuk WA', 'kecil');
    salin.onclick = async () => {
      await navigator.clipboard.writeText(teks ? `_"${teks}"_\n\n*${ref}*` : `*${ref}*`);
      salin.textContent = 'Tersalin';
    };
    const ulang = buat('button', 'Ayat lain', 'kecil');
    ulang.onclick = lagi;
    kartu.replaceChildren(
      buat('small', judul),
      buat('p', teks || 'Teks tidak dimuat di versi ini. Buka rujukannya di Alkitab Anda.'),
      buat('p', ref), salin, ' ', ulang);
  }

  // Ayat hari ini sama sepanjang hari, berganti keesokan harinya
  const d = new Date();
  const hari = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  const ayatAcak = () => tampilkan('Ayat pilihan', acak(SEMUA), ayatAcak);

  for (const [rasa, daftarAyat] of Object.entries(RASA)) {
    const t = buat('button', rasa, 'kecil');
    let ke = Math.floor(Math.random() * daftarAyat.length);
    const berikut = () => tampilkan(`Untuk yang sedang: ${rasa.toLowerCase()}`, daftarAyat[ke++ % daftarAyat.length], berikut);
    t.onclick = berikut;
    pilihan.append(t);
  }
  tampilkan('Ayat pilihan hari ini', SEMUA[hari % SEMUA.length], ayatAcak);

  // ---------- Bacaan menurut kalender liturgi ----------
  const WARNA = { p: ['putih', '#e9e2cc'], m: ['merah', '#b3413a'], h: ['hijau', '#4f9a6b'], u: ['ungu', '#7b5ea7'], r: ['rose', '#c9788a'] };
  const KITAB = Object.fromEntries('Kej=Kejadian,Kel=Keluaran,Im=Imamat,Bil=Bilangan,Ul=Ulangan,Yos=Yosua,Hak=Hakim-hakim,Rut=Rut,1Sam=1 Samuel,2Sam=2 Samuel,1Raj=1 Raja-raja,2Raj=2 Raja-raja,1Taw=1 Tawarikh,2Taw=2 Tawarikh,Ezr=Ezra,Neh=Nehemia,Tob=Tobit,Ydt=Yudit,Est=Ester,1Mak=1 Makabe,2Mak=2 Makabe,Ayb=Ayub,Mzm=Mazmur,Ams=Amsal,Pkh=Pengkhotbah,Kid=Kidung Agung,Keb=Kebijaksanaan Salomo,Sir=Yesus bin Sirakh,Yes=Yesaya,Yer=Yeremia,Rat=Ratapan,Bar=Barukh,Yeh=Yehezkiel,Dan=Daniel,Hos=Hosea,Yl=Yoel,Am=Amos,Ob=Obaja,Yun=Yunus,Mi=Mikha,Nah=Nahum,Hab=Habakuk,Zef=Zefanya,Hag=Hagai,Za=Zakharia,Mal=Maleakhi,Mat=Matius,Mrk=Markus,Luk=Lukas,Yoh=Yohanes,Kis=Kisah Para Rasul,Rm=Roma,1Kor=1 Korintus,2Kor=2 Korintus,Gal=Galatia,Ef=Efesus,Flp=Filipi,Kol=Kolose,1Tes=1 Tesalonika,2Tes=2 Tesalonika,1Tim=1 Timotius,2Tim=2 Timotius,Tit=Titus,Flm=Filemon,Ibr=Ibrani,Yak=Yakobus,1Ptr=1 Petrus,2Ptr=2 Petrus,1Yoh=1 Yohanes,2Yoh=2 Yohanes,3Yoh=3 Yohanes,Yud=Yudas,Why=Wahyu'
    .split(',').map(x => x.split('=')));
  const RENUNG = ['Kata mana yang paling menyentuhku hari ini?', 'Apa satu hal kecil yang bisa kulakukan hari ini?', 'Untuk siapa aku ingin berdoa setelah membaca ini?', 'Di mana aku melihat kebaikan Tuhan hari ini?', 'Apa yang perlu kulepaskan hari ini?'];

  // "1Yoh 3:22-4:6" atau "Mat 4:12-17,23-25" menjadi daftar ayat
  async function ambilBacaan(ref) {
    const [singkat, sisa] = ref.split(' ');
    const b = (await ambil('books.json')).find(x => x.name === KITAB[singkat]);
    if (!b) return [];
    const kitab = await ambil(`kitab/${b.id}.json`);
    const hasil = [];
    let pasal;
    for (const potong of sisa.replace(/[a-z]/g, '').split(/[.,;+]/)) {
      let [awal, akhir = awal] = potong.split('-');
      if (awal.includes(':')) [pasal, awal] = awal.split(':').map(Number);
      const lintas = potong.split('-')[1]?.includes(':');
      const [pasalAkhir, ayatAkhir] = lintas ? akhir.split(':').map(Number) : [pasal, Number(String(akhir).split(':').pop())];
      for (const c of kitab.chapters)
        if (c.chapter >= pasal && c.chapter <= pasalAkhir)
          for (const v of c.verses)
            if ((c.chapter > pasal || v.verse >= Number(awal)) && (c.chapter < pasalAkhir || v.verse <= ayatAkhir))
              hasil.push(v);
      pasal = pasalAkhir;
    }
    return hasil;
  }

  async function liturgi() {
    const r = await fetch('data/liturgi.json');
    if (!r.ok) return;
    const semua = await r.json();
    const panel = buat('div');
    panel.style.cssText = kartu.style.cssText;
    const tanggal = buat('input');
    tanggal.type = 'date';
    tanggal.value = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
    const isiHari = buat('div');

    function gambar() {
      const h = semua[tanggal.value];
      if (!h) {
        isiHari.replaceChildren(buat('p', 'Bacaan untuk tanggal ini belum tersedia. Lihat kalender liturgi resmi.'));
        panel.style.borderTop = '';
        return;
      }
      const [warna, kode] = WARNA[h.warna];
      panel.style.borderTop = `6px solid ${kode}`;
      const bacaan = buat('div');
      const tombol = h.bacaan.map((ref, i) => {
        const jenis = i === h.bacaan.length - 1 ? 'Injil' : i === 1 ? 'Mazmur' : 'Bacaan';
        const t = buat('button', `${jenis}: ${ref}`, 'kecil');
        t.style.margin = '.2rem';
        t.onclick = async () => {
          bacaan.replaceChildren(buat('p', 'Memuat…'));
          const ayat = await ambilBacaan(ref).catch(() => []);
          const salin = buat('button', 'Salin untuk WA', 'kecil');
          salin.onclick = async () => {
            const kutipan = ayat.map(v => v.text).join(' ');
            await navigator.clipboard.writeText(`*${h.nama}*\n${jenis}: ${ref}` + (kutipan ? `\n\n_"${kutipan}"_` : ''));
            salin.textContent = 'Tersalin';
          };
          bacaan.replaceChildren(
            ...(ayat.length ? ayat.map(v => buat('p', `${v.verse}. ${v.text}`)) : [buat('p', 'Teks tidak dimuat di versi ini.')]),
            salin);
        };
        return t;
      });
      const hariKe = Math.floor(Date.parse(tanggal.value) / 86400000);
      isiHari.replaceChildren(buat('h3', h.nama), buat('small', `Warna liturgi: ${warna}`), buat('div'), ...tombol, bacaan,
        buat('p', 'Renungan: ' + RENUNG[hariKe % RENUNG.length]));
    }

    tanggal.onchange = gambar;
    const perbarui = buat('button', 'Perbarui data', 'kecil');
    perbarui.onclick = async () => {
      perbarui.textContent = 'Memeriksa…';
      try {
        const cek = await fetch('data/liturgi.json?cek=' + Date.now(), { cache: 'no-store' });
        if (!cek.ok) throw new Error();
        const baru = await cek.json();
        for (const nama of await caches.keys())
          if (nama.startsWith('pik-')) await (await caches.open(nama)).delete('data/liturgi.json');
        await fetch('data/liturgi.json', { cache: 'reload' });
        Object.assign(semua, baru);
        gambar();
        perbarui.textContent = `Sudah terbaru, sampai ${Object.keys(semua).sort().pop()}`;
      } catch (e) {
        perbarui.textContent = 'Gagal, periksa internet';
      }
    };
    panel.append(buat('small', 'Bacaan Liturgi '), tanggal, isiHari,
      buat('small', 'Rujukan dari kalender doakatolik.id. Cocokkan dengan kalender resmi Gereja.'), buat('br'),
      buat('small', `Data tersedia sampai ${Object.keys(semua).sort().pop()} `), perbarui);
    kotak.prepend(panel);
    gambar();
  }
  liturgi().catch(() => { /* tanpa data liturgi, ayat pilihan tetap tampil */ });
})();
