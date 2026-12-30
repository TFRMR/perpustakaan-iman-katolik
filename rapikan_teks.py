# Merapikan sisa tanda hubung dari PDF ("se-gala" -> "segala") di data-lokal/
# Pakai: python3 rapikan_teks.py          (lihat dulu)
#        python3 rapikan_teks.py --tulis  (simpan perubahan)
import json, re, sys
from collections import Counter
from pathlib import Path

berkas = sorted(Path('data-lokal/kitab').glob('*.json'))
kitab = {p: json.loads(p.read_text(encoding='utf-8')) for p in berkas}

def semua_teks():
    for k in kitab.values():
        for c in k['chapters']:
            for v in c['verses']:
                yield v, 'text'
                if 'heading' in v:
                    yield v, 'heading'

biasa, berhubung = Counter(), Counter()
for v, f in semua_teks():
    biasa.update(x.lower() for x in re.findall(r'(?<![\w-])[^\W\d]+(?![\w-])', v[f]))
    berhubung.update(x.lower() for x in re.findall(r'(?<![\w-])[^\W\d]+-[^\W\d]+(?![\w-])', v[f]))

diubah = Counter()
def ganti(m):
    a, b = m.group(1), m.group(2)
    x, y, utuh = a.lower(), b.lower(), (a + b).lower()
    if not b.islower():                      # Kepada-Mu, se-Israel: dibiarkan
        return m.group(0)
    if x == y or x.endswith(y) or y.startswith(x):   # anak-anak, berjalan-jalan
        return m.group(0)
    if biasa[utuh] >= 2 and biasa[utuh] >= berhubung[x + '-' + y]:
        diubah[m.group(0) + ' -> ' + a + b] += 1
        return a + b
    return m.group(0)

for v, f in semua_teks():
    v[f] = re.sub(r'(?<![\w-])([^\W\d]+)-([^\W\d]+)(?![\w-])', ganti, v[f])

print(sum(diubah.values()), 'perbaikan,', len(diubah), 'bentuk berbeda')
for bentuk, n in diubah.most_common(30):
    print(f'  {bentuk} ({n})')

if '--tulis' in sys.argv:
    for p, k in kitab.items():
        p.write_text(json.dumps(k, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('Tersimpan.')
else:
    print('Belum disimpan. Tambahkan --tulis kalau sudah cocok.')
