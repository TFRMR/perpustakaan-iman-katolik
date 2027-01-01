# Menambah dokumen terbaru, pengantar Wikipedia, dan topik aktual. Pakai: python3 tambah_dokumen.py
import json, urllib.parse

V = 'https://www.vatican.va/'
F = V + 'content/francesco/en/encyclicals/documents/'
C = V + 'roman_curia/congregations/cfaith/documents/'
VAT2 = V + 'archive/hist_councils/ii_vatican_council/'
DOKPEN = 'https://www.dokpenkwi.org/wp-content/uploads/'
EN = 'Baca di Vatican.va (Inggris)'

def muat(p):
    return json.load(open(p, encoding='utf-8'))
def simpan(p, d):
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

katalog = muat('data/dokumen.json')

def isi(awalan, judul, ringkasan, tautan=None, label=EN, kelompok=None, pokok=None):
    """Tambah judul baru, atau perbarui yang sudah ada."""
    kat = next(k for k in katalog if k['kategori'].startswith(awalan))
    d = next((x for k in katalog for x in k['isi'] if x['judul'] == judul), None)
    if not d:
        d = {'judul': judul}
        if kelompok:
            d['kelompok'] = kelompok
        kat['isi'].insert(0, d)
    d['ringkasan'] = ringkasan
    if tautan:
        d['tautan'], d['label'] = tautan, label
    if pokok:
        d['pokok'] = pokok

T = 'Terbaru: teknologi dan martabat manusia'
if not any(k['kategori'] == T for k in katalog):
    katalog.insert(1, {'kategori': T, 'isi': []})

isi('Terbaru', 'Antiqua et Nova', 'Catatan Vatikan (2025) tentang hubungan kecerdasan buatan dan kecerdasan manusia.',
    C + 'rc_ddf_doc_20250128_antiqua-et-nova_en.html', pokok=[
    'AI adalah hasil karya manusia yang bisa diarahkan untuk kebaikan atau keburukan.',
    'AI dipakai untuk melengkapi kecerdasan manusia, bukan menggantikan kekayaannya (no. 112).',
    'Waspada konten palsu dan manipulasi informasi (no. 85–87).',
    'Senjata yang membunuh tanpa keputusan manusia sangat memprihatinkan secara etis (no. 100).'])
isi('Terbaru', 'Magnifica Humanitas', 'Ensiklik Leo XIV (15 Mei 2026): menjaga pribadi manusia di zaman kecerdasan buatan.',
    V + 'content/leo-xiv/en/encyclicals/documents/20260515-magnifica-humanitas.html', pokok=[
    'Teknologi bukan musuh, tetapi tidak pernah netral: ia membawa watak pembuat dan pemakainya (no. 9).',
    'Di zaman AI, kewajiban mendesak kita adalah tetap sungguh manusiawi (no. 15).',
    'Data, algoritma, dan platform juga untuk kebaikan bersama, bukan dikuasai segelintir pihak (no. 67–72).',
    'AI meniru sebagian fungsi akal, tetapi tidak punya pengalaman atau hati nurani moral (sekitar no. 99).',
    'Pemakaian AI yang menyentuh hidup orang bukan sekadar urusan teknis (no. 102).'])
isi('Terbaru', 'Dignitas Infinita', 'Deklarasi (2024): martabat tiap manusia tidak terhapus oleh keadaan apa pun.',
    C + 'rc_ddf_doc_20240402_dignitas-infinita_en.html')

isi('3.', 'Laudato Si’', 'Merawat bumi, rumah kita bersama.', F + 'papa-francesco_20150524_enciclica-laudato-si.html')
isi('3.', 'Fratelli Tutti', 'Persaudaraan dan persahabatan sosial.', F + 'papa-francesco_20201003_enciclica-fratelli-tutti.html')
isi('3.', 'Dilexit Nos', 'Kasih dalam Hati Kudus Yesus.', F + '20241024-enciclica-dilexit-nos.html')
isi('3.', 'Evangelii Gaudium', 'Sukacita Injil dan dimensi sosial pewartaan.',
    V + 'content/francesco/en/apost_exhortations/documents/papa-francesco_esortazione-ap_20131124_evangelii-gaudium.html', kelompok='Anjuran apostolik')
isi('3.', 'Redemptoris Missio', 'Perutusan Gereja, termasuk inkulturasi.', kelompok='Ensiklik Paus Yohanes Paulus II')
isi('2.', 'Gaudium et Spes', 'Gereja di dunia modern, termasuk hubungan iman dan budaya.',
    VAT2 + 'documents/vat-ii_const_19651207_gaudium-et-spes_en.html', kelompok='Dokumen Vatikan II')
isi('2.', 'Dignitatis Humanae', 'Kebebasan beragama.',
    VAT2 + 'documents/vat-ii_decl_19651207_dignitatis-humanae_en.html', kelompok='Dokumen Vatikan II')
isi('2.', 'Ad Gentes', 'Kegiatan misioner Gereja dan penghargaan pada budaya setempat.',
    DOKPEN + '2020/02/Seri-Dokumen-Gerejawi-No-13-AD-GENTES.pdf', 'PDF Indonesia (Dokpen KWI)', 'Dokumen Vatikan II')
isi('2.', 'Nostra Aetate', 'Sikap Gereja terhadap agama-agama bukan Kristen.',
    'https://keuskupansurabaya.org/media/document/Seri-Dokumen-Gerejawi-DIGNITATIS-HUMANAE-NOSTRA-AETATE.pdf',
    'PDF Indonesia (Keuskupan Surabaya)', 'Dokumen Vatikan II')
isi('2.', 'Vatikan II', 'Pembaruan hidup Gereja dan hubungannya dengan dunia modern.', VAT2 + 'index.htm', 'Dokumen lengkap di Vatican.va')

# Pengantar Wikipedia untuk tiap judul (bukan sumber resmi)
konsili = next(k for k in katalog if k['kategori'].startswith('2.'))
nama_konsili = [d['judul'] for d in konsili['isi'] if d.get('kelompok') == '21 konsili']
for k in katalog:
    for d in k['isi']:
        if d['judul'] in ('Alkitab Katolik', 'Dokumen Contoh'):
            continue
        cari = ('Konsili ' if d['judul'] in nama_konsili else '') + d['judul']
        d['pengantar'] = 'https://id.wikipedia.org/w/index.php?title=Istimewa:Pencarian&search=' + urllib.parse.quote(cari)
simpan('data/dokumen.json', katalog)

# ---------- Topik ----------
topik = muat('data/indeks.json')
def t(judul, kata, ringkasan, ayat, kgk='', dokumen=(), poin=()):
    if any(x['judul'] == judul for x in topik):
        return
    daftar = []
    for a in ayat.split(';'):
        nama, pasal, v = a.split(':')
        awal, _, akhir = v.partition('-')
        daftar.append([nama, int(pasal), int(awal), int(akhir or awal)])
    x = {'judul': judul, 'kata': kata, 'ringkasan': ringkasan, 'ayat': daftar, 'kgk': kgk}
    if dokumen: x['dokumen'] = list(dokumen)
    if poin: x['poin'] = list(poin)
    topik.insert(0, x)

t('Kecerdasan Buatan', 'ai kecerdasan buatan robot chatgpt claude teknologi algoritma digital',
  'AI boleh dipakai sebagai alat bantu, asal melayani martabat manusia dan tidak menggantikan tanggung jawab nurani.',
  'Kejadian:1:27;Kejadian:11:4;Matius:25:14-15', '2292–2295', ['Magnifica Humanitas', 'Antiqua et Nova'],
  ['Magnifica Humanitas no. 9: teknologi tidak pernah netral.',
   'Magnifica Humanitas sekitar no. 99: AI tidak punya hati nurani moral.',
   'Antiqua et Nova no. 112: AI melengkapi, bukan menggantikan, kecerdasan manusia.'])
t('Media dan Hoaks', 'hoaks berita palsu medsos media sosial internet fitnah gosip deepfake',
  'Kita wajib mencari dan menyampaikan kebenaran, termasuk di ruang digital.',
  'Efesus:4:25;Yakobus:3:5-6;Yohanes:8:32', '2464–2499', ['Antiqua et Nova'],
  ['Antiqua et Nova no. 85–87: bahaya konten palsu buatan AI.'])
t('Martabat Manusia', 'martabat hak asasi manusia perundungan diskriminasi perdagangan orang',
  'Setiap orang diciptakan menurut gambar Allah, sehingga martabatnya tidak bergantung pada kemampuan atau keadaannya.',
  'Kejadian:1:26-27;Galatia:3:28', '1700–1706, 1929–1938', ['Dignitas Infinita'])
t('Inkulturasi', 'inkulturasi budaya adat jawa gamelan tradisi liturgi daerah wayang',
  'Gereja menghargai unsur baik dalam budaya dan menyatukannya dengan iman, sambil memurnikan yang bertentangan dengan Injil.',
  '1 Korintus:9:22-23;Kisah Para Rasul:17:22-23;Wahyu:7:9', '1204–1206, 854', ['Sacrosanctum Concilium', 'Ad Gentes', 'Gaudium et Spes', 'Redemptoris Missio'],
  ['Sacrosanctum Concilium no. 37–40: penyesuaian liturgi dengan budaya, di bawah wewenang Gereja.',
   'Ad Gentes no. 22: Gereja setempat menimba kekayaan budayanya.',
   'Gaudium et Spes no. 53–62: iman dan kebudayaan.'])
t('Agama Lain', 'agama lain islam hindu buddha dialog toleransi antaragama kerukunan',
  'Gereja menghormati apa yang benar dan suci dalam agama lain, berdialog, dan tetap bersaksi tentang Kristus.',
  '1 Petrus:3:15-16;Roma:12:18', '839–848', ['Nostra Aetate', 'Dignitatis Humanae'],
  ['Nostra Aetate no. 2: tidak menolak apa pun yang benar dan suci dalam agama lain.'])
t('Takhayul dan Perdukunan', 'dukun santet jimat ramalan primbon takhayul sihir klenik',
  'Iman menolak sihir, ramalan, dan jimat, karena kepercayaan penuh diberikan kepada Allah. Adat yang baik perlu dibedakan dari praktik ini.',
  'Ulangan:18:10-12;Kisah Para Rasul:19:19', '2110–2117')
t('Mendoakan Arwah', 'arwah leluhur slametan tahlil nyadran ziarah makam 40 hari 1000 hari',
  'Gereja mendoakan orang yang telah meninggal. Bentuk adatnya dapat diberi isi iman sesuai pedoman keuskupan setempat.',
  '2 Makabe:12:44-45;Yohanes:11:25-26', '958, 1032')
t('Teknologi Reproduksi', 'bayi tabung inseminasi kloning rahim embrio genetik',
  'Ilmu kedokteran dihargai, tetapi kehidupan manusia harus dihormati sejak awal dan tidak diperlakukan sebagai barang buatan.',
  'Mazmur:139:13-14', '2373–2379', ['Donum Vitae', 'Dignitas Personae'])
t('Iman dan Ilmu', 'sains ilmu pengetahuan evolusi penciptaan teori big bang',
  'Iman dan akal budi tidak bertentangan; penelitian yang jujur membantu kita mengagumi karya Pencipta.',
  'Mazmur:19:2;Roma:1:20', '159, 283–284', ['Fides et Ratio'])
simpan('data/indeks.json', topik)

# ---------- Sisipan kecil pada tampilan ----------
def sisip(berkas, tanda, sebelum, baru):
    s = open(berkas, encoding='utf-8').read()
    if tanda in s:
        return
    assert sebelum in s, berkas
    open(berkas, 'w', encoding='utf-8').write(s.replace(sebelum, baru, 1))

sisip('katalog.js', 'dok.pokok', "    div.append(nama);\n",
"""    if (dok.pokok) {   // ringkasan lokal, bisa dibaca offline
      const det = el('details');
      det.append(el('summary', 'Pokok isi'), ...dok.pokok.map(x => el('small', '• ' + x)));
      nama.append(det);
    }
    if (dok.pengantar) {
      const w = el('a', 'Pengantar di Wikipedia (bukan sumber resmi)');
      w.href = dok.pengantar; w.target = '_blank'; w.rel = 'noopener';
      w.style.cssText = 'display:block;font-size:.75rem;opacity:.75';
      nama.append(w);
    }
    div.append(nama);
""")
sisip('indeks.js', 't.poin', "    sumber('Katekismus Gereja Katolik', t.kgk);\n",
"""    if (t.poin) isi.append(el('p', 'Pokok rujukan:', 'margin-bottom:0'), ...t.poin.map(x => el('p', '• ' + x, 'margin:.3rem 0')));
    if (t.kgk) sumber('Katekismus Gereja Katolik', t.kgk);
""")

semua = [d for k in katalog for d in k['isi']]
print(len(semua), 'judul,', sum('tautan' in d for d in semua), 'bertautan resmi/rujukan |', len(topik), 'topik')
