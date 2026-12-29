# Mengambil bacaan liturgi dari doakatolik.id lalu menambahkannya ke data/liturgi.json
# Pakai: python3 update_liturgi.py            (bulan ini dan dua bulan ke depan)
import datetime, json, re, sys, time, urllib.error, urllib.request, urllib.robotparser
from html.parser import HTMLParser

SITUS = 'https://doakatolik.id'
UA = 'PerpustakaanImanKatolik/1.0 (github.com/TFRMR/perpustakaan-iman-katolik)'
BERKAS = 'data/liturgi.json'
URUTAN = ['bacaan1', 'mazmur', 'bacaan2', 'injil']
WARNA = {'putih': 'p', 'merah': 'm', 'hijau': 'h', 'ungu': 'u', 'rose': 'r', 'merah muda': 'r'}

class Kalender(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hari, self.kini = {}, None

    def handle_starttag(self, tag, attrs):
        if tag != 'a':
            return
        a = dict(attrs)
        m = re.search(r'/liturgi/(\d{4}-\d\d-\d\d)(?:\?ibadat=misa#misa-(\w+))?$', a.get('href') or '')
        if not m:
            return
        tanggal, jenis = m.groups()
        h = self.hari.setdefault(tanggal, {'ref': {}})
        if jenis:
            self.kini = (tanggal, jenis, [])
        elif '·' in (a.get('title') or ''):
            nama, warna = a['title'].rsplit('·', 1)
            h['nama'] = nama.strip()
            h['warna'] = WARNA.get(warna.replace('warna', '').strip().lower(), 'p')

    def handle_data(self, data):
        if self.kini:
            self.kini[2].append(data)

    def handle_endtag(self, tag):
        if tag == 'a' and self.kini:
            tanggal, jenis, teks = self.kini
            self.hari[tanggal]['ref'][jenis] = ''.join(teks).strip()
            self.kini = None

def urai(html):
    k = Kalender()
    k.feed(html)
    return {t: {'nama': h['nama'], 'warna': h['warna'], 'bacaan': [h['ref'][j] for j in URUTAN if h['ref'].get(j)]}
            for t, h in k.hari.items() if 'nama' in h and h['ref'].get('injil')}

def unduh(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode('utf-8')

def main():
    izin = urllib.robotparser.RobotFileParser()
    try:
        izin.parse(unduh(SITUS + '/robots.txt').splitlines())
    except urllib.error.HTTPError as e:
        if e.code != 404:
            raise
        izin.parse([])   # tidak ada robots.txt berarti tidak ada larangan
    with open(BERKAS, encoding='utf-8') as f:
        data = json.load(f)
    hari_ini = datetime.date.today()
    dapat = 0
    for geser in range(3):
        tahun, bulan = divmod(hari_ini.year * 12 + hari_ini.month - 1 + geser, 12)
        url = f'{SITUS}/kalender/{tahun}/{bulan + 1}'
        if not izin.can_fetch(UA, url):
            sys.exit('Situs tidak mengizinkan pengambilan otomatis: ' + url)
        baru = urai(unduh(url))
        print(url, len(baru), 'hari')
        data.update(baru)
        dapat += len(baru)
        time.sleep(3)
    if not dapat:
        sys.exit('Tidak ada data terbaca, berkas lama tidak diubah.')
    with open(BERKAS, 'w', encoding='utf-8') as f:
        json.dump(dict(sorted(data.items())), f, ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main()
