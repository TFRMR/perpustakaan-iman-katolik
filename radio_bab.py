# 1) Radio membacakan ayat saja, ada tombol untuk menyalakan rujukan. 2) Tulisan "pasal" menjadi "bab".
# Pakai: python3 radio_bab.py   (aman dijalankan ulang)
from pathlib import Path

def sisip(berkas, pasangan):
    p = Path(berkas)
    s = p.read_text(encoding='utf-8')
    for lama, baru, tanda in pasangan:
        if tanda in s:
            continue
        if lama not in s:
            print('  TIDAK KETEMU di', berkas, ':', lama.strip()[:50])
            continue
        s = s.replace(lama, baru, 1)
    p.write_text(s, encoding='utf-8')

# ---------- Radio ----------
sisip('radio.js', [
    ("  document.body.append(kotak);\n",
     """  // Rujukan (kitab, bab, ayat) tidak dibacakan, kecuali tombol ini dinyalakan
  const tombolRujukan = buat('1:1');
  kotak.prepend(tombolRujukan);
  let bacaRujukan = localStorage.getItem('pik-rujukan') === '1';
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
    localStorage.setItem('pik-rujukan', bacaRujukan ? '1' : '0');
    tandaiRujukan();
  };
  document.body.append(kotak);
""", 'tombolRujukan'),
    ("    const teks = ref + sec.querySelector('p').textContent;\n",
     "    const teks = (bacaRujukan ? ref : '') + sec.querySelector('p').textContent;\n", "(bacaRujukan ? ref : '')"),
    ("' pasal $1'", "' bab $1'", "' bab $1'"),
    # ayat berikutnya langsung menyambung, tanpa menunggu
    ("if (nomor === giliran) selesai = true; };", "if (nomor === giliran) sambung(); };", 'sambung()'),
    ("  function berhenti() {\n",
     """  let abaikanSampai = 0;
  function sambung() {
    const lanjut = dibacakan?.nextElementSibling;
    if (!lanjut) { selesai = true; return; }
    abaikanSampai = Date.now() + 1500;   // beri waktu layar bergeser
    lanjut.scrollIntoView({ behavior: 'smooth' });
    if (lanjut.dataset.ayat) ucapkan(lanjut);
  }

  function berhenti() {
""", 'function sambung'),
    ("    if (sec !== dibacakan) {",
     "    if (Date.now() < abaikanSampai) return;\n    if (sec !== dibacakan) {", '< abaikanSampai) return'),
])

# ---------- "pasal" menjadi "bab" (hanya tulisan yang terlihat) ----------
sisip('app.js', [("'Pasal ' + n", "'Bab ' + n", "'Bab ' + n")])
sisip('index.html', [('aria-label="Pasal"', 'aria-label="Bab"', 'aria-label="Bab"')])
sisip('cari.js', [("'Buka pasal'", "'Buka bab'", "'Buka bab'")])
sisip('fokus.js', [
    ("'Pasal selesai. Lanjut ke pasal berikutnya?'", "'Bab selesai. Lanjut ke bab berikutnya?'", "'Bab selesai."),
    ("keterangan pasal.'", "keterangan bab.'", "keterangan bab.'"),
])
sisip('komunitas.js', [("'Baca pasal'", "'Baca bab'", "'Baca bab'")])
p = Path('README.md')
if p.exists():
    s = p.read_text(encoding='utf-8')
    p.write_text(s.replace('kitab dan pasal', 'kitab dan bab'), encoding='utf-8')
print('Selesai.')
