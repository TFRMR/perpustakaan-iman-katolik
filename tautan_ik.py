# Mengisi tautan katalog dokumen ke imankatolik.or.id. Pakai: python3 tautan_ik.py
import json

BERKAS = 'data/dokumen.json'
IK = 'https://www.imankatolik.or.id/'
TAUTAN = {}

def isi(label, halaman, *judul):
    for j in judul:
        TAUTAN[j] = (IK + halaman, label)

konsili = {'Nicea I': 'nicea1', 'Konstantinopel I': 'Const1', 'Efesus': 'efe', 'Khalsedon': 'chal',
           'Konstantinopel II': 'Const2', 'Konstantinopel III': 'Const3', 'Nicea II': 'nicea2',
           'Konstantinopel IV': 'Const4', 'Lateran I': 'lat1', 'Lateran II': 'lat2', 'Lateran III': 'lat3',
           'Lateran IV': 'lat4', 'Lyon I': 'lyon1', 'Lyon II': 'lyon2', 'Vienne': 'viane', 'Konstanz': 'Constance',
           'Florence': 'florence', 'Lateran V': 'lat5', 'Trente': 'trent', 'Vatikan I': 'kv1', 'Vatikan II': 'kv2'}
for judul, hal in konsili.items():
    isi('Baca di Iman Katolik', hal + '.html', judul)

isi('Pilih dokumennya di Iman Katolik', 'kvii.php', 'Dei Verbum', 'Sacrosanctum Concilium',
    'Pedoman Umum Misale Romawi', 'Redemptionis Sacramentum', 'Dominus Iesus')
isi('Daftar ensiklik di Iman Katolik', 'ensiklik.html', 'Rerum Novarum', 'Mystici Corporis Christi', 'Mediator Dei',
    'Mater et Magistra', 'Pacem in Terris', 'Mysterium Fidei', 'Humanae Vitae', 'Redemptor Hominis',
    'Veritatis Splendor', 'Evangelium Vitae', 'Fides et Ratio', 'Deus Caritas Est', 'Spe Salvi', 'Caritas in Veritate')
isi('Cari di Iman Katolik', 'katekismus.php', 'Katekismus Gereja Katolik')
isi('Cari di Iman Katolik', 'khk.php', 'Kitab Hukum Kanonik')
isi('Baca di Iman Katolik', 'credotrente.html', 'Syahadat Nicea-Konstantinopel')
isi('Baca di Iman Katolik', 'credotathanasius.html', 'Syahadat Athanasius')
isi('Baca di Iman Katolik', 'credopararasul.html', 'Syahadat Para Rasul')
isi('Baca di Iman Katolik', 'maria-dikandung-tanpa-noda.html', 'Maria Dikandung Tanpa Noda')
isi('Baca di Iman Katolik', 'maria-diangkat-kesurga.html', 'Maria Diangkat ke Surga')
isi('Buka di Iman Katolik', 'kalenderliturgi.html', 'Kalender Liturgi')
isi('Baca di Iman Katolik', 'tatacara-perkawinan-katolik.html', 'Tata Cara Perkawinan')
isi('Buka di Iman Katolik', 'Santo%20Santa/ok.html', 'Biografi Santo-Santa')

with open(BERKAS, encoding='utf-8') as f:
    data = json.load(f)

for kategori in data:   # tambahkan Syahadat Para Rasul bila belum ada
    if kategori['kategori'].startswith('5.') and not any(d['judul'] == 'Syahadat Para Rasul' for d in kategori['isi']):
        kategori['isi'].insert(0, {'judul': 'Syahadat Para Rasul', 'ringkasan': 'Pengakuan iman singkat yang diwariskan dari para rasul.'})

jumlah = 0
for kategori in data:
    for d in kategori['isi']:
        if d['judul'] in TAUTAN:
            d['tautan'], d['label'] = TAUTAN[d['judul']]
            jumlah += 1

with open(BERKAS, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
semua = [d for k in data for d in k['isi']]
print(jumlah, 'tautan Iman Katolik diisi')
print(sum('tautan' in d for d in semua), 'dari', len(semua), 'judul sudah punya tautan')
