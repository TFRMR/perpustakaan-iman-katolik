// Slide ayat, akun (username + PIN), suka, komentar, teman, dan pesan
(() => {
  const $id = i => document.getElementById(i);
  const el = (tag, teks, gaya) => {
    const e = document.createElement(tag);
    if (teks) e.textContent = teks;
    if (gaya) e.style.cssText = gaya;
    return e;
  };
  const btn = (teks, aksi) => { const b = el('button', teks); b.className = 'kecil'; b.onclick = aksi; return b; };
  const isian = (hint, tipe = 'text') => { const i = el('input', '', 'display:block;width:100%;margin:.4rem 0'); i.placeholder = hint; i.type = tipe; return i; };
  const ambilLokal = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const muatSkrip = src => new Promise((ok, gagal) => { const s = el('script'); s.src = src; s.onload = ok; s.onerror = gagal; document.head.append(s); });
  let sb, saya;   // klien Supabase dan profil yang sedang masuk
  let pengelola = false;
  const cek = ({ data, error }) => { if (error) throw error; return data; };
  const coba = fn => async () => { try { await fn(); } catch (e) { alert(e.message || 'Gagal, periksa internet'); } };
  const avatar = (p, ukuran = 32) => {
    const i = el(p?.avatar_url ? 'img' : 'span', p?.avatar_url ? '' : '✝', `display:inline-block;width:${ukuran}px;height:${ukuran}px;border-radius:50%;object-fit:cover;text-align:center;vertical-align:middle;margin-right:.4rem;background:#1d4734;line-height:${ukuran}px`);
    if (p?.avatar_url) { i.src = p.avatar_url; i.alt = ''; }
    return i;
  };

  // ---------- Lembar bawah (komentar dan pesan) ----------
  const lembar = el('div', '', 'position:fixed;left:0;right:0;bottom:58px;max-width:42rem;max-height:65vh;overflow:auto;margin:auto;padding:1rem;background:#0f2a20;color:#ece5cf;border-top:2px solid #d9b25a;z-index:12');
  lembar.hidden = true;
  document.body.append(lembar);
  let jeda;
  const tutupLembar = () => { clearInterval(jeda); lembar.hidden = true; };

  async function komentar(ref) {
    tutupLembar();
    const daftarK = el('div');
    const tulis = isian('Tulis komentar…');
    tulis.maxLength = 500;
    const muat = async () => {
      const data = cek(await sb.from('pik_komentar').select('id,isi,user_id,pik_profiles(username,avatar_url)').eq('ref', ref).order('id', { ascending: false }).limit(50));
      daftarK.replaceChildren(...data.map(k => {
        const d = el('div', '', 'margin:.7rem 0');
        d.append(avatar(k.pik_profiles, 24), el('strong', k.pik_profiles.username), el('div', k.isi));
        if (saya?.id === k.user_id) d.append(btn('Hapus', coba(async () => { cek(await sb.from('pik_komentar').delete().eq('id', k.id)); await muat(); })));
        else if (pengelola) d.append(btn('Hapus (pengelola)', coba(async () => { if (!confirm('Hapus komentar ini?')) return; cek(await sb.from('pik_komentar').delete().eq('id', k.id)); await muat(); })));
        else if (saya) d.append(
          btn('Lapor', coba(async () => { cek(await sb.from('pik_laporan').insert({ komentar_id: k.id })); alert('Laporan terkirim'); })),
          btn('Blokir', coba(async () => { cek(await sb.from('pik_blokir').insert({ target: k.user_id })); await muat(); })));
        return d;
      }));
    };
    lembar.replaceChildren(btn('Tutup', tutupLembar), el('h3', `Komentar ${ref}`),
      ...(saya ? [tulis, btn('Kirim', coba(async () => {
        if (!tulis.value.trim()) return;
        cek(await sb.from('pik_komentar').insert({ ref, isi: tulis.value.trim() }));
        tulis.value = '';
        await muat();
      }))] : [el('p', 'Masuk di tab Komunitas untuk berkomentar.')]), daftarK);
    lembar.hidden = false;
    await coba(muat)();
  }

  async function obrolan(t) {
    tutupLembar();
    const isiChat = el('div'), tulis = isian('Tulis pesan…');
    tulis.maxLength = 1000;
    const muat = async () => {
      const data = cek(await sb.from('pik_pesan').select('dari,isi').or(`dari.eq.${t.id},ke.eq.${t.id}`).order('id', { ascending: false }).limit(50));
      isiChat.replaceChildren(...data.reverse().map(m => el('p', m.isi, `text-align:${m.dari === saya.id ? 'right' : 'left'}`)));
    };
    lembar.replaceChildren(btn('Tutup', tutupLembar), el('h3', t.username), isiChat, tulis, btn('Kirim', coba(async () => {
      if (!tulis.value.trim()) return;
      cek(await sb.from('pik_pesan').insert({ ke: t.id, isi: tulis.value.trim() }));
      tulis.value = '';
      await muat();
      lembar.scrollTop = lembar.scrollHeight;
    })));
    lembar.hidden = false;
    await coba(muat)();
    jeda = setInterval(() => muat().catch(() => {}), 5000);
  }

  // ---------- Slide ayat (seperti video pendek) ----------
  const layar = el('div', '', 'position:fixed;inset:0;z-index:11;overflow-y:auto;scroll-snap-type:y mandatory;background:#081a13;color:#ece5cf;display:none');
  layar.id = 'pik-layar';   // menu bawah tetap terlihat di bawahnya
  document.body.append(layar);
  let pengamat;
  const mulaiLihat = new Map();

  function tandaiDibaca(sec) {
    const t = mulaiLihat.get(sec);
    mulaiLihat.delete(sec);
    if (!t || Date.now() - t < 2000) return;   // digeser cepat tidak dihitung
    const semua = ambilLokal('pik-ayat'), kunci = sec.dataset.pasal;
    semua[kunci] ||= {};
    semua[kunci][sec.dataset.ayat] ||= new Date().toLocaleDateString('sv');
    localStorage.setItem('pik-ayat', JSON.stringify(semua));
    if (sec.dataset.kitab)   // hanya bacaan urut yang menggeser penanda, bukan ayat acak
      localStorage.setItem('pik-fokus', JSON.stringify({ k: Number(sec.dataset.kitab), p: sec.dataset.noPasal, a: Number(sec.dataset.urut), t: Date.now() }));
    jadwalSinkron();
  }

  let pilihanBaru = false;
  for (const i of ['kitab', 'pasal']) $id(i).addEventListener('change', e => { if (e.isTrusted) pilihanBaru = true; });
  // ---------- Racikan "Untuk Anda" ----------
  const FAVORIT = ['Mazmur', 'Amsal', 'Matius', 'Markus', 'Lukas', 'Yohanes', 'Roma', '1 Korintus', 'Filipi', 'Yakobus', 'Yesaya'];
  const sudahTampil = new Set();
  const undi = a => a[Math.floor(Math.random() * a.length)];

  const simpananKitab = new Map();
  async function kitabCepat(id) {
    if (!simpananKitab.has(String(id))) simpananKitab.set(String(id), await ambil(`kitab/${id}.json`));
    return simpananKitab.get(String(id));
  }
  let berikutnya, pulihAcak;

  async function racik(jumlah) {
    // Minat: kitab yang pernah dibaca, ditandai di jurnal, atau disukai
    const namaKitab = r => r.replace(/ [^ ]+$/, '');
    const minat = [...Object.keys(ambilLokal('pik-ayat')), ...Object.keys(ambilLokal('pik-jurnal'))].map(namaKitab);
    if (sb && saya) minat.push(...((await sb.from('pik_ayat_suka').select('ref').eq('user_id', saya.id).limit(100)).data || []).map(x => namaKitab(x.ref)));
    const hasil = [], dibaca = ambilLokal('pik-ayat');
    // Cukup tiga kitab per racikan, supaya tidak banyak berkas yang dimuat
    const pilihKitabAcak = () => {
      const acak = Math.random();
      const nama = acak < .4 && minat.length ? undi(minat) : acak < .75 ? undi(FAVORIT) : undi(daftar).name;
      return daftar.find(b => b.name === nama) || undi(daftar);
    };
    const kolam = await Promise.all([1, 2, 3].map(() => kitabCepat(pilihKitabAcak().id)));
    for (let coba = 0; hasil.length < jumlah && coba < 150; coba++) {
      const k = undi(kolam);
      const c = undi(k.chapters), v = undi(c.verses), kunci = `${k.name} ${c.chapter}`, ref = `${kunci}:${v.verse}`;
      const longgar = coba > 100;   // bila pilihan habis, syarat dilonggarkan
      if (hasil.some(x => x.ref === ref)) continue;
      if (!longgar && (sudahTampil.has(ref) || dibaca[kunci]?.[v.verse] || v.text.length < 50 || v.text.length > 260)) continue;
      sudahTampil.add(ref);
      hasil.push({ ref, kunci, v, kitabId: k.id, pasal: c.chapter, urut: hasil.length });
    }
    return hasil;
  }

  async function slide(kitabId, pasalLabel) {
    const mode = kitabId === 'acak' ? 'acak' : 'urut';
    if (mode === 'acak' && pasalLabel !== 'baru' && pulihAcak) return pulihAcak();
    if (mode === 'acak') kitabId = pasalLabel = null;
    if (mode === 'urut' && !kitabId && saya) await Promise.race([sinkron().catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
    const penanda = ambilLokal('pik-fokus');
    kitabId ||= penanda.k || $id('kitab').value;
    pasalLabel ||= penanda.p || $id('pasal').value;
    let kitab, pasal, kunci, i, butir;
    try {
      if (mode === 'acak') { butir = await (berikutnya || racik(6)); berikutnya = null; }
      else {
        kitab = await kitabCepat(kitabId);
        i = Math.max(0, kitab.chapters.findIndex(c => String(c.chapter) === String(pasalLabel)));
        pasal = kitab.chapters[i];
        kunci = `${kitab.name} ${pasal.chapter}`;
        butir = pasal.verses.map((v, urut) => ({ ref: `${kunci}:${v.verse}`, kunci, v, kitabId: kitab.id, pasal: pasal.chapter, urut }));
      }
    } catch (e) { return alert('Kitab belum bisa dimuat'); }
    const refs = butir.map(x => x.ref);
    let suka = [];

    pengamat?.disconnect();
    mulaiLihat.clear();
    pengamat = new IntersectionObserver(es => es.forEach(e => {
      if (e.intersectionRatio >= .6) {
        mulaiLihat.set(e.target, Date.now());
      } else tandaiDibaca(e.target);
    }), { root: layar, threshold: [0, .6] });

    const gayaSlide = 'box-sizing:border-box;height:100%;scroll-snap-align:start;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:3.5rem 1.5rem';
    const pembaruSuka = [];
    const bagian = butir.map(({ ref, kunci: kunciAyat, v, kitabId: idKitab, pasal: noPasal, urut }) => {
      const sec = el('section', '', gayaSlide);
      Object.assign(sec.dataset, { pasal: kunciAyat, ayat: v.verse, urut });
      if (mode === 'urut') Object.assign(sec.dataset, { kitab: idKitab, noPasal });
      let jumlah = suka.filter(s => s.ref === ref).length;
      let sudah = suka.some(s => s.ref === ref && s.user_id === saya?.id);
      const like = btn('', coba(async () => {
        if (!saya) return alert('Masuk di tab Komunitas untuk menyukai ayat.');
        cek(sudah ? await sb.from('pik_ayat_suka').delete().eq('ref', ref).eq('user_id', saya.id) : await sb.from('pik_ayat_suka').insert({ ref }));
        jumlah += sudah ? -1 : 1;
        sudah = !sudah;
        gambar();
      }));
      const gambar = () => { like.textContent = `${sudah ? '♥' : '♡'} ${jumlah}`; };
      gambar();
      pembaruSuka.push(() => {
        jumlah = suka.filter(x => x.ref === ref).length;
        sudah = suka.some(x => x.ref === ref && x.user_id === saya?.id);
        gambar();
      });
      const aksi = el('div', '', 'display:flex;gap:.6rem;margin-top:1.5rem');
      aksi.append(like, btn('Komentar', () => sb ? komentar(ref) : alert('Komunitas belum diatur.')));
      if (mode === 'acak') aksi.append(btn('Baca pasal', () => slide(idKitab, noPasal)));
      sec.append(el('small', ref, 'color:#d9b25a'), el('p', v.text, 'max-width:34rem;max-height:65%;overflow:auto;font-size:clamp(1.2rem,5vw,1.8rem);line-height:1.7'), aksi);
      return sec;
    });
    const akhir = el('section', '', gayaSlide);
    const berikut = mode === 'acak' ? () => slide('acak', 'baru')
      : kitab.chapters[i + 1] ? () => slide(kitab.id, kitab.chapters[i + 1].chapter) : null;
    akhir.append(el('p', mode === 'acak' ? 'Ayat berikutnya…' : `${kunci} selesai.`));
    if (berikut) akhir.append(btn('Lanjut', berikut));

    if (berikut) {
      const lanjut = new IntersectionObserver(es => {
        if (es[0].intersectionRatio < .9 || !akhir.isConnected) return;
        lanjut.disconnect();
        setTimeout(() => { if (akhir.isConnected && layar.style.display !== 'none') berikut(); }, 700);
      }, { root: layar, threshold: .9 });
      setTimeout(() => lanjut.observe(akhir), 0);
    }

    const tutup = btn('✕ Tutup', () => {
      mulaiLihat.forEach((t, s) => tandaiDibaca(s));
      pengamat.disconnect();
      tutupLembar();
      layar.style.display = 'none';
      document.body.style.overflow = '';
      sinkron().catch(() => {});
      const p = ambilLokal('pik-fokus');
      if (mode === 'urut' && p.k && !pilihanBaru) {
        for (const [id, nilai] of [['kitab', p.k], ['pasal', p.p]]) { $id(id).value = nilai; $id(id).dispatchEvent(new Event('change')); }
      }
    });
    tutup.style.cssText = 'position:fixed;top:.8rem;right:.8rem;z-index:1;background:#0f2a20';
    // Pilihan mode di kiri atas
    const pilihan = el('div', '', 'position:fixed;top:.6rem;left:.6rem;z-index:1;display:flex;gap:.3rem');
    for (const [nama, nilai] of [['Untuk Anda', 'acak'], ['Lanjutkan', 'urut']]) {
      const b = btn(nama, () => { localStorage.setItem('pik-mode', nilai); slide(nilai === 'acak' ? 'acak' : undefined); });
      b.style.cssText = `font-size:.75rem;background:${mode === nilai ? '#d9b25a' : '#0f2a20'};color:${mode === nilai ? '#10241b' : '#a9b8a4'}`;
      pilihan.append(b);
    }
    layar.replaceChildren(tutup, pilihan, ...bagian, akhir);
    layar.style.display = 'block';
    document.dispatchEvent(new Event('pik-slide'));
    document.body.style.overflow = 'hidden';
    const dibaca = ambilLokal('pik-ayat')[kunci] || {};
    const diPenanda = mode === 'urut' && String(penanda.k) === String(kitab.id) && String(penanda.p) === String(pasal.chapter);
    bagian[mode === 'acak' ? 0 : diPenanda ? Math.min(penanda.a, bagian.length - 1) : Math.max(0, pasal.verses.findIndex(v => !dibaca[v.verse]))]?.scrollIntoView();
    bagian.forEach(s => pengamat.observe(s));
    if (sb) sb.from('pik_ayat_suka').select('ref,user_id').in('ref', refs).then(({ data }) => { suka = data || []; pembaruSuka.forEach(f => f()); });
    if (mode === 'acak') {
      const penonton = pengamat;
      pulihAcak = () => {
        layar.replaceChildren(tutup, pilihan, ...bagian, akhir);
        layar.style.display = 'block';
        document.body.style.overflow = 'hidden';
        pengamat = penonton;
        bagian.forEach(x => penonton.observe(x));
        document.dispatchEvent(new Event('pik-slide'));
      };
      berikutnya = racik(6);
      berikutnya.catch(() => { berikutnya = null; });
    }
  }

  // ---------- Sinkron peta baca ----------
  async function sinkron() {
    pengelola = false;
    if (!saya) return;
    pengelola = (await sb.rpc('pik_saya_pengelola')).data === true;
    const simpanan = cek(await sb.from('pik_progres').select('data').eq('user_id', saya.id).maybeSingle())?.data || {};
    const awan = simpanan.ayat || {};
    let fokus = ambilLokal('pik-fokus');
    if (simpanan.fokus?.k && (!fokus.k || (simpanan.fokus.t || 0) > (fokus.t || 0))) {
      fokus = simpanan.fokus;
      localStorage.setItem('pik-fokus', JSON.stringify(fokus));
    }
    const lokal = ambilLokal('pik-ayat');
    for (const [k, v] of Object.entries(awan)) lokal[k] = { ...v, ...lokal[k] };
    localStorage.setItem('pik-ayat', JSON.stringify(lokal));
    cek(await sb.from('pik_progres').upsert({ user_id: saya.id, data: { ayat: lokal, fokus } }));
  }

  // Kirim beberapa detik setelah membaca, dan saat aplikasi ditinggalkan
  let tundaSinkron;
  function jadwalSinkron() {
    clearTimeout(tundaSinkron);
    tundaSinkron = setTimeout(() => sinkron().catch(() => {}), 4000);
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden') return;
    mulaiLihat.forEach((t, sec) => tandaiDibaca(sec));
    sinkron().catch(() => {});
  });

  // ---------- Tab Komunitas ----------
  const ruang = el('section');
  ruang.hidden = true;
  const tabku = el('button', 'Komunitas');
  document.querySelector('.tab').append(tabku);
  $id('ruang-dokumen').after(ruang);
  tabku.onclick = () => {
    for (const r of ['kitab', 'dokumen']) { $id('ruang-' + r).hidden = true; $id('tab-' + r).setAttribute('aria-pressed', 'false'); }
    ruang.hidden = false;
    tabku.setAttribute('aria-pressed', 'true');
    coba(gambarRuang)();
  };
  for (const r of ['kitab', 'dokumen']) $id('tab-' + r).addEventListener('click', () => { ruang.hidden = true; tabku.setAttribute('aria-pressed', 'false'); });

  async function muatSaya() {
    const sesi = cek(await sb.auth.getSession()).session;
    saya = sesi ? cek(await sb.from('pik_profiles').select('id,username,avatar_url').eq('id', sesi.user.id).maybeSingle()) : null;
    if (!saya) return;
    // Perangkat dipakai akun lain: jangan campur peta bacanya
    const pemilik = localStorage.getItem('pik-pemilik');
    if (pemilik && pemilik !== saya.id) { localStorage.removeItem('pik-ayat'); localStorage.removeItem('pik-fokus'); }
    localStorage.setItem('pik-pemilik', saya.id);
    await sinkron();
  }

  async function unggahFoto(berkas) {
    const gambar = await createImageBitmap(berkas), sisi = Math.min(gambar.width, gambar.height);
    const c = el('canvas');
    c.width = c.height = 128;
    c.getContext('2d').drawImage(gambar, (gambar.width - sisi) / 2, (gambar.height - sisi) / 2, sisi, sisi, 0, 0, 128, 128);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .8));
    const jalur = `${saya.id}/foto.jpg`;
    cek(await sb.storage.from('pik-avatar').upload(jalur, blob, { upsert: true, contentType: 'image/jpeg' }));
    const url = sb.storage.from('pik-avatar').getPublicUrl(jalur).data.publicUrl + '?v=' + Date.now();
    cek(await sb.from('pik_profiles').update({ avatar_url: url }).eq('id', saya.id));
    saya.avatar_url = url;
  }

  // ---------- Daftar anggota dan profil ----------
  async function dataOrang() {
    const [orang, relasi, terblokir] = (await Promise.all([
      sb.from('pik_profiles').select('id,username,avatar_url').order('dibuat', { ascending: false }).limit(500),
      sb.from('pik_teman').select('dari,ke,diterima'),
      sb.from('pik_blokir').select('target')
    ])).map(cek);
    const blokir = terblokir.map(b => b.target);
    const hubungan = o => relasi.find(r => r.dari === o.id || r.ke === o.id);
    const status = o => {
      const r = hubungan(o);
      return !r ? 'asing' : r.diterima ? 'teman' : r.dari === saya.id ? 'mengikuti' : 'pengikut';
    };
    return { semua: orang.filter(o => o.id !== saya.id && !blokir.includes(o.id)), status, hubungan };
  }

  function petak(daftarO, kolom) {
    const g = el('div', '', `display:grid;grid-template-columns:repeat(${kolom},minmax(0,1fr));gap:.5rem;margin-top:.5rem`);
    g.append(...daftarO.map(o => {
      const b = el('button', '', 'background:none;border:0;padding:0;text-align:center;min-width:0');
      b.append(avatar(o, 44), el('small', o.username, 'display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.7rem'));
      b.onclick = coba(() => halamanProfil(o));
      return b;
    }));
    return g;
  }

  async function halamanDaftar(teks, daftarO) {
    const cari = isian('Cari username');
    const wadah = el('div');
    const gambar = () => wadah.replaceChildren(petak(daftarO.filter(o => o.username.includes(cari.value.trim().toLowerCase())), 5));
    cari.oninput = gambar;
    gambar();
    ruang.replaceChildren(btn('‹ Kembali', coba(gambarRuang)), el('h3', teks), cari, wadah);
  }

  // Tamu: satu baris avatar anggota di bawah kolom masuk
  async function barisTamu(penanda) {
    const semua = cek(await sb.from('pik_profiles').select('id,username,avatar_url').order('dibuat', { ascending: false }).limit(500));
    if (saya || !penanda.isConnected || !semua.length) return;   // halaman sudah berganti
    const judul = el('div', '', 'display:flex;justify-content:space-between;align-items:center;margin-top:1.5rem');
    judul.append(el('strong', 'Sahabat'), btn('Lihat selengkapnya', coba(() => halamanDaftar('Semua sahabat', semua))));
    ruang.append(judul, petak(semua.slice(0, 6), 6));
  }

  async function halamanProfil(o) {
    if (!saya) {   // tamu hanya melihat nama dan foto
      const kepalaTamu = el('div', '', 'text-align:center;margin:1.5rem 0');
      kepalaTamu.append(avatar(o, 96), el('h2', o.username), el('p', 'Masuk atau daftar untuk mengikuti dan mendoakan.'));
      const masuk = btn('Masuk / Daftar', coba(async () => {
        await gambarRuang();
        ruang.querySelector('input')?.focus();
        scrollTo(0, 0);
      }));
      masuk.style.cssText = 'display:block;margin:1rem auto;padding:.7rem 2rem;font-size:1rem;background:#d9b25a;color:#10241b';
      kepalaTamu.append(masuk);
      ruang.replaceChildren(btn('‹ Kembali', coba(gambarRuang)), kepalaTamu);
      const { data: p } = await sb.from('pik_pegangan').select('ref,alasan').eq('user_id', o.id).maybeSingle();
      if (p) masuk.before(el('p', `📌 ${p.ref}${p.alasan ? ' · ' + p.alasan : ''}`, 'color:#d9b25a'));
      return;
    }
    const { status, hubungan } = await dataOrang();
    const s = status(o), r = hubungan(o);
    const ulang = () => halamanProfil(o);
    const hapus = async () => cek(await sb.from('pik_teman').delete().eq('dari', r.dari).eq('ke', r.ke));
    const aksi = el('div', '', 'display:flex;justify-content:center;gap:.6rem');
    if (s === 'asing') aksi.append(btn('Ikuti', coba(async () => { cek(await sb.from('pik_teman').insert({ ke: o.id })); await ulang(); })));
    if (s === 'mengikuti') aksi.append(btn('Berhenti mengikuti', coba(async () => { await hapus(); await ulang(); })));
    if (s === 'pengikut') aksi.append(btn('Ikuti balik', coba(async () => { cek(await sb.from('pik_teman').update({ diterima: true }).eq('dari', o.id).eq('ke', saya.id)); await ulang(); })));
    if (s === 'teman') aksi.append(btn('✉ Pesan', () => obrolan(o)), btn('Berhenti berteman', coba(async () => {
      if (!confirm(`Berhenti berteman dengan ${o.username}?`)) return;
      await hapus();
      await ulang();
    })));
    const kepala = el('div', '', 'text-align:center;margin:1.5rem 0');
    kepala.append(avatar(o, 96), el('h2', o.username), el('p', s === 'teman' ? 'Saling berteman' : s === 'pengikut' ? 'Mengikutimu' : ''), aksi);
    ruang.replaceChildren(btn('‹ Kembali', coba(gambarRuang)), kepala);
    try { ruang.append(await bagianDoa(o, ulang)); } catch (e) { /* doa.sql belum dijalankan */ }
  }

  // ---------- Ayat pegangan dan intensi doa ----------
  const PILIH_INTENSI = 'id,isi,untuk,user_id,pik_profiles!pik_intensi_user_id_fkey(username,avatar_url)';

  function kartuIntensi(x, doa, ulang) {
    const d = el('div', '', 'margin:.6rem 0;padding:.6rem .8rem;border:1px solid var(--garis,#999);border-radius:10px');
    d.append(avatar(x.pik_profiles, 24), el('strong', x.pik_profiles.username), el('div', x.isi));
    if (x.user_id === saya.id) {
      const pendoa = doa.filter(a => a.intensi_id === x.id).map(a => a.pik_profiles?.username).filter(Boolean);
      d.append(el('small', `${x.untuk === 'semua' ? 'Untuk semua sahabat' : 'Untuk teman'}${pendoa.length ? ' · Didoakan oleh ' + pendoa.join(', ') : ''} `));
    } else {
      const sudah = doa.some(a => a.intensi_id === x.id && a.user_id === saya.id);
      const t = btn(sudah ? '🙏 Sudah kudoakan' : '🙏 Aku doakan', coba(async () => {
        if (sudah) cek(await sb.from('pik_doa').delete().eq('intensi_id', x.id).eq('user_id', saya.id));
        else cek(await sb.from('pik_doa').insert({ intensi_id: x.id }));
        await ulang();
      }));
      d.append(t);
    }
    if (x.user_id === saya.id || pengelola) d.append(btn('Hapus', coba(async () => {
      if (!confirm('Hapus intensi ini?')) return;
      cek(await sb.from('pik_intensi').delete().eq('id', x.id));
      await ulang();
    })));
    return d;
  }

  const ambilDoa = async () => cek(await sb.from('pik_doa').select('intensi_id,user_id,pik_profiles(username)'));

  async function bagianDoa(o, ulang) {
    const kotak = el('div', '', 'margin-top:1.2rem'), milik = o.id === saya.id;
    const [p, intensi, doa] = await Promise.all([
      sb.from('pik_pegangan').select('ref,alasan').eq('user_id', o.id).maybeSingle().then(cek),
      sb.from('pik_intensi').select(PILIH_INTENSI).eq('user_id', o.id).order('id', { ascending: false }).then(cek),
      ambilDoa()
    ]);
    if (p) kotak.append(el('p', `📌 ${p.ref}${p.alasan ? ' · ' + p.alasan : ''}`, 'text-align:center;color:#d9b25a'));
    if (intensi.length) kotak.append(el('strong', 'Intensi doa'), ...intensi.map(x => kartuIntensi(x, doa, ulang)));
    if (!milik) return kotak;

    const ref = isian('Ayat pegangan, mis. Yoh 3:16'), alasan = isian('Mengapa ayat ini? (satu kalimat)');
    ref.maxLength = 40; alasan.maxLength = 140;
    ref.value = p?.ref || ''; alasan.value = p?.alasan || '';
    const isi = isian('Mohon doa untuk…'), untuk = el('select');
    isi.maxLength = 200;
    untuk.append(new Option('Hanya teman', 'teman'), new Option('Semua sahabat', 'semua'));
    const tulis = el('details');
    tulis.append(el('summary', 'Tulis ayat pegangan atau intensi'),
      ref, alasan, btn('Simpan ayat', coba(async () => { cek(await sb.from('pik_pegangan').upsert({ user_id: saya.id, ref: ref.value.trim(), alasan: alasan.value.trim() })); await ulang(); })),
      el('hr'), isi, untuk, ' ', btn('Kirim intensi', coba(async () => { cek(await sb.from('pik_intensi').insert({ isi: isi.value.trim(), untuk: untuk.value })); await ulang(); })),
      el('p', 'Jangan menulis nama atau penyakit orang lain tanpa izinnya.', 'font-size:.8rem'));
    kotak.append(tulis);
    return kotak;
  }

  // Intensi terbaru dari orang lain, di halaman Profil
  async function intensiSesama(ulang) {
    const [data, doa] = await Promise.all([
      sb.from('pik_intensi').select(PILIH_INTENSI).neq('user_id', saya.id).order('id', { ascending: false }).limit(5).then(cek),
      ambilDoa()
    ]);
    const kotak = el('div', '', 'margin-top:1.2rem');
    if (data.length) kotak.append(el('strong', 'Mohon didoakan'), ...data.map(x => kartuIntensi(x, doa, ulang)));
    return kotak;
  }

  async function gambarRuang() {
    if (!sb) return ruang.replaceChildren(el('p', 'Komunitas belum diatur atau sedang offline. Membaca tetap bisa seperti biasa.'));
    if (!saya) {
      const nama = isian('Username (huruf, angka, _)'), pin = isian('PIN 6 angka', 'password');
      pin.inputMode = 'numeric';
      const periksa = () => {
        if (!/^[a-z0-9_]{3,20}$/.test(nama.value.trim().toLowerCase())) throw new Error('Username 3–20 huruf, angka, atau _');
        if (!/^\d{6}$/.test(pin.value)) throw new Error('PIN harus 6 angka');
        return nama.value.trim().toLowerCase();
      };
      ruang.replaceChildren(el('h2', 'Masuk'), nama, pin,
        btn('Masuk', coba(async () => {
          const email = cek(await sb.rpc('pik_email_masuk', { nama: periksa() }));
          if (!email) throw new Error('Username atau PIN salah');
          cek(await sb.auth.signInWithPassword({ email, password: pin.value }));
          await muatSaya();
          await gambarRuang();
        })), ' ',
        btn('Daftar baru', coba(async () => {
          const username = periksa();
          if (cek(await sb.rpc('pik_email_masuk', { nama: username }))) throw new Error('Username sudah dipakai');
          cek(await sb.auth.signUp({ email: `${crypto.randomUUID()}@anggota.tofarmer.xyz`, password: pin.value, options: { data: { username, app: 'pik' } } }));
          await muatSaya();
          await gambarRuang();
        })),
        el('p', 'Jangan pakai PIN ATM. PIN yang lupa tidak bisa dipulihkan sendiri. Pesan tidak dienkripsi ujung ke ujung.', 'font-size:.85rem'));
      barisTamu(nama).catch(() => {});
      return;
    }
    const cari = isian('Username teman'), baru = isian('Username baru'), pinBaru = isian('PIN baru (6 angka)', 'password'), foto = isian('', 'file');
    foto.accept = 'image/*';
    foto.onchange = coba(async () => { await unggahFoto(foto.files[0]); await gambarRuang(); });
    const atur = el('details');
    atur.append(el('summary', 'Pengaturan'), el('small', 'Ganti foto'), foto,
      baru, btn('Ganti username', coba(async () => { cek(await sb.from('pik_profiles').update({ username: baru.value.trim().toLowerCase() }).eq('id', saya.id)); await muatSaya(); await gambarRuang(); })),
      pinBaru, btn('Ganti PIN', coba(async () => {
        if (!/^\d{6}$/.test(pinBaru.value)) throw new Error('PIN harus 6 angka');
        cek(await sb.auth.updateUser({ password: pinBaru.value }));
        alert('PIN diganti');
      })),
      el('hr'), btn('Keluar', coba(async () => { await sinkron(); await sb.auth.signOut(); saya = null; await gambarRuang(); })), ' ',
      btn('Hapus akun', coba(async () => {
        if (!confirm('Hapus akun beserta komentar dan pesan?')) return;
        cek(await sb.rpc('pik_hapus_akun'));
        await sb.auth.signOut();
        saya = null;
        await gambarRuang();
      })));
    const kepala = el('h2');
    kepala.append(avatar(saya, 48), saya.username);
    if (!ruang.hasChildNodes()) ruang.replaceChildren(el('p', 'Memuat profil…', 'text-align:center'));
    const { semua, status } = await dataOrang();
    const teman = semua.filter(o => status(o) === 'teman'), pengikut = semua.filter(o => status(o) === 'pengikut');
    const judul = (teks, daftarO) => {
      const d = el('div', '', 'display:flex;justify-content:space-between;align-items:center;margin-top:1.2rem');
      d.append(el('strong', teks), btn('Selengkapnya', coba(() => halamanDaftar(teks, daftarO))));
      return d;
    };
    ruang.replaceChildren(kepala,
      judul('Teman', teman), teman.length ? petak(teman.slice(0, 6), 6) : el('small', 'Belum ada teman.'),
      ...(pengikut.length ? [judul('Mengikutimu', pengikut), petak(pengikut.slice(0, 6), 6)] : []),
      judul('Semua sahabat', semua), petak(semua.slice(0, 10), 5), atur);
    const tempatDoa = el('div', 'Memuat doa…');
    atur.before(tempatDoa);
    Promise.all([bagianDoa(saya, gambarRuang), intensiSesama(gambarRuang)])
      .then(bagian => tempatDoa.replaceChildren(...bagian))
      .catch(() => { tempatDoa.textContent = 'Fitur doa belum bisa dimuat.'; });
    if (pengelola) panelPengelola().then(panel => ruang.append(panel)).catch(() => {});
  }

  // ---------- Panel pengelola ----------
  async function panelPengelola() {
    const kotak = el('details');
    const isiK = el('div');
    const muat = async () => {
      const data = cek(await sb.from('pik_laporan').select('id,pik_komentar(id,ref,isi,user_id,pik_profiles(username))').order('id', { ascending: false }).limit(50));
      isiK.replaceChildren(...(data.length ? data.map(l => {
        const k = l.pik_komentar, d = el('div', '', 'margin:.8rem 0');
        d.append(el('small', `${k.pik_profiles.username} · ${k.ref}`), el('div', k.isi),
          btn('Hapus komentar', coba(async () => { cek(await sb.from('pik_komentar').delete().eq('id', k.id)); await muat(); })),
          btn('Abaikan', coba(async () => { cek(await sb.from('pik_laporan').delete().eq('id', l.id)); await muat(); })),
          btn('Hapus akun', coba(async () => {
            if (!confirm(`Hapus akun ${k.pik_profiles.username} beserta semua datanya?`)) return;
            cek(await sb.rpc('pik_hapus_pengguna', { target: k.user_id }));
            await muat();
          })));
        return d;
      }) : [el('p', 'Tidak ada laporan.')]));
    };
    kotak.append(el('summary', 'Panel pengelola'), isiK);
    await muat();
    return kotak;
  }

  // ---------- Mulai ----------
  const fokus = [...document.querySelectorAll('#ruang-kitab button')].find(b => b.textContent === 'Mode Fokus');
  if (fokus) fokus.onclick = () => {
    const manual = pilihanBaru;
    pilihanBaru = false;
    if (manual) slide($id('kitab').value, $id('pasal').value);
    else slide();
  };
  window.pikSlide = slide;
  window.pikSiap = (async () => {
    await muatSkrip('config.js');
    if (!window.PIK?.url) return;
    await muatSkrip('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js');
    sb = supabase.createClient(PIK.url, PIK.key, { auth: { storageKey: 'pik-sesi' } });
    await muatSaya();
  })().catch(() => {});
})();
