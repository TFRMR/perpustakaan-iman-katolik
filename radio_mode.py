# Rujukan dibacakan secara bawaan di mode acak, tidak di Lanjutkan / Mode Fokus
# Pakai: python3 radio_mode.py   (jalankan setelah radio_bab.py, aman diulang)
from pathlib import Path

p = Path('radio.js')
s = p.read_text(encoding='utf-8')

def sisip(lama, baru, tanda):
    global s
    if tanda in s:
        return
    assert lama in s, 'Tidak ketemu: ' + lama.strip()[:50] + ' (sudah jalankan radio_bab.py?)'
    s = s.replace(lama, baru, 1)

sisip("  function tandaiRujukan() {\n",
"""  // Acak: rujukan dibacakan. Urut (Lanjutkan / Mode Fokus): tidak. Pilihan tiap mode diingat sendiri.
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
""", 'function sesuaikan')
sisip("localStorage.setItem('pik-rujukan', bacaRujukan ? '1' : '0');",
      "localStorage.setItem(kunciRujukan, bacaRujukan ? '1' : '0');", "setItem(kunciRujukan")
sisip("    const nomor = ++giliran;\n", "    sesuaikan();\n    const nomor = ++giliran;\n", "    sesuaikan();\n    const nomor")
sisip("    kotak.style.display = l ? 'flex' : 'none';\n",
      "    kotak.style.display = l ? 'flex' : 'none';\n    if (l) sesuaikan();\n", "if (l) sesuaikan();")

p.write_text(s, encoding='utf-8')
print('Selesai.')
