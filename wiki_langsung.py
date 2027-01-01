# Mengganti tautan pencarian Wikipedia menjadi tautan langsung ke artikelnya (Indonesia, lalu Inggris)
import json, re, time, urllib.error, urllib.parse, urllib.request

BERKAS = 'data/dokumen.json'
UA = 'PerpustakaanImanKatolik/1.0 (github.com/TFRMR/perpustakaan-iman-katolik)'
# Artikel hanya diterima bila pembukaannya memang membahas Gereja / kekristenan
COCOK = re.compile(r'gereja|katolik|kristen|paus|konsili|uskup|santo|santa|vatikan|teolog|ensiklik|liturgi|iman|'
                   r'church|catholic|christian|pope|council|bishop|saint|vatican|theolog|encyclical|liturg', re.I)

INGGRIS = {
    'Nicea I': 'First Council of Nicaea', 'Konstantinopel I': 'First Council of Constantinople',
    'Efesus': 'Council of Ephesus', 'Khalsedon': 'Council of Chalcedon',
    'Konstantinopel II': 'Second Council of Constantinople', 'Konstantinopel III': 'Third Council of Constantinople',
    'Nicea II': 'Second Council of Nicaea', 'Konstantinopel IV': 'Fourth Council of Constantinople',
    'Lateran I': 'First Council of the Lateran', 'Lateran II': 'Second Council of the Lateran',
    'Lateran III': 'Third Council of the Lateran', 'Lateran IV': 'Fourth Council of the Lateran',
    'Lyon I': 'First Council of Lyon', 'Lyon II': 'Second Council of Lyon', 'Vienne': 'Council of Vienne',
    'Konstanz': 'Council of Constance', 'Florence': 'Council of Florence',
    'Lateran V': 'Fifth Council of the Lateran', 'Trente': 'Council of Trent',
    'Vatikan I': 'First Vatican Council', 'Vatikan II': 'Second Vatican Council',
}

def calon(judul):
    if judul in INGGRIS:   # konsili
        return [('id', 'Konsili ' + judul), ('en', INGGRIS[judul])]
    polos = judul.replace('’', "'")
    return [('id', polos), ('en', polos)]

def tanya(bahasa, judul):
    """Kembalikan {judul yang diminta: judul artikel} untuk artikel yang ada dan relevan."""
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': '2', 'redirects': 1,
                                'prop': 'extracts|pageprops', 'exintro': 1, 'explaintext': 1,
                                'exlimit': 'max', 'titles': '|'.join(judul)})
    req = urllib.request.Request(f'https://{bahasa}.wikipedia.org/w/api.php?{q}', headers={'User-Agent': UA})
    for ke in range(1, 7):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                d = json.load(r)['query']
            break
        except urllib.error.HTTPError as e:
            if e.code != 429 or ke == 6:
                raise
            saran = e.headers.get('Retry-After', '') if e.headers else ''
            tunggu = int(saran) if saran.isdigit() else 30 * ke
            print(f'  Wikipedia minta jeda, menunggu {tunggu} detik...')
            time.sleep(tunggu)
    langkah = {x['from']: x['to'] for x in d.get('normalized', [])}
    alih = {x['from']: x['to'] for x in d.get('redirects', [])}
    sah = {p['title'] for p in d.get('pages', [])
           if not p.get('missing') and 'disambiguation' not in p.get('pageprops', {})
           and COCOK.search(p.get('extract', ''))}
    hasil = {}
    for j in judul:
        t = langkah.get(j, j)
        t = alih.get(t, t)
        if t in sah:
            hasil[j] = t
    return hasil

def main():
    with open(BERKAS, encoding='utf-8') as f:
        data = json.load(f)
    semua = [d for k in data for d in k['isi'] if d['judul'] not in ('Alkitab Katolik', 'Dokumen Contoh')]
    temuan = {}
    for bahasa in ('id', 'en'):
        minta = sorted({t for d in semua for b, t in calon(d['judul']) if b == bahasa})
        for i in range(0, len(minta), 20):
            for asal, tujuan in tanya(bahasa, minta[i:i + 20]).items():
                temuan[(bahasa, asal)] = tujuan
            print(f'  {bahasa}: {min(i + 20, len(minta))}/{len(minta)}', flush=True)
            time.sleep(5)
        print('Wikipedia', bahasa, 'selesai dicek')
    jumlah = 0
    for d in semua:
        d.pop('pengantar', None)
        for kunci in calon(d['judul']):
            if kunci in temuan:
                d['pengantar'] = f"https://{kunci[0]}.wikipedia.org/wiki/" + urllib.parse.quote(temuan[kunci].replace(' ', '_'))
                jumlah += 1
                break
    with open(BERKAS, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(jumlah, 'artikel langsung,', len(semua) - jumlah, 'judul tanpa pengantar')

    s = open('katalog.js', encoding='utf-8').read()
    lama = "el('a', 'Pengantar di Wikipedia (bukan sumber resmi)')"
    if lama in s:
        baru = "el('a', `Wikipedia${dok.pengantar.includes('//en.') ? ' Inggris' : ''} (bukan sumber resmi)`)"
        open('katalog.js', 'w', encoding='utf-8').write(s.replace(lama, baru))

if __name__ == '__main__':
    main()
