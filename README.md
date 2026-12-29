# Perpustakaan Iman Katolik

Web sederhana untuk membaca Kitab Suci, dan kelak menjadi tempat menemukan dokumen serta pedoman resmi Gereja Katolik. Dibuat ringan, bisa dibaca offline, tanpa akun.

**Situs:** https://tfrmr.github.io/perpustakaan-iman-katolik/

## Penting dibaca

- **Bukan situs resmi Gereja.** Proyek ini prakarsa pribadi. Tidak mewakili, disahkan, atau berafiliasi dengan Takhta Suci, KWI, keuskupan, LAI, maupun LBI.
- **Versi publik masih memakai teks contoh.** Teks Alkitab Terjemahan Baru (© LAI 1974) dan Deuterokanonika (© LBI 1976) belum dimuat karena belum ada izin tertulis.
- **Jangan dijadikan rujukan resmi.** Untuk liturgi, katekese, atau kutipan resmi, pakailah edisi cetak atau sumber resmi.
- **Bisa ada salah ketik.** Data hasil konversi dari PDF belum diperiksa ayat demi ayat.
- **Bukan pengganti pendampingan.** Untuk pergumulan iman atau pribadi, bicaralah dengan imam, pendamping rohani, atau tenaga profesional.

## Fitur

Sudah ada:
- Pilih kitab dan pasal
- Pencarian kata (minimal 3 huruf, menampilkan hingga 200 hasil)
- Mode terang dan gelap
- Mengingat bacaan terakhir
- Bisa dibuka offline setelah pernah dimuat. Kitab diunduh bertahap di latar belakang, kecuali mode hemat data aktif

Rencana:
- Ayat harian dan pencarian menurut suasana hati
- Jurnal pribadi dan highlight, dengan ekspor dan impor
- Mode baca fokus dan peta kebiasaan membaca
- Kuis ayat
- Pembaca suara
- Grafik kemunculan kata dan tokoh
- Katalog dokumen Gereja

## Susunan berkas

| Berkas | Kegunaan |
| --- | --- |
| `index.html` | Kerangka halaman |
| `style.css` | Tampilan |
| `app.js` | Memuat, menampilkan, dan mencari |
| `sw.js` | Simpanan offline |
| `pecah_data.py` | Memecah data menjadi satu berkas per kitab |
| `data/` | Data yang tayang publik |
| `data-lokal/` | Data pribadi di komputer sendiri, tidak ikut Git |

## Menjalankan di komputer

Perlu Git dan Python 3.

```bash
git clone git@github.com:TFRMR/perpustakaan-iman-katolik.git
cd perpustakaan-iman-katolik
python3 -m http.server 8000
```

Buka `http://localhost:8000`.

Di `localhost`, aplikasi membaca `data-lokal/`. Folder itu tidak ada di repo, jadi buat dulu:

```bash
python3 pecah_data.py lokasi/alkitab.json   # dari berkas milik sendiri
```

Kalau hanya ingin mencoba dengan teks contoh:

```bash
python3 pecah_data.py
cp -r data/. data-lokal/
```

## Privasi

- Tidak ada akun, iklan, atau pelacak yang dipasang oleh proyek ini.
- Tema dan bacaan terakhir disimpan hanya di browser Anda (`localStorage`). Menghapus data browser akan menghapusnya.
- Situs dihosting di GitHub Pages, yang dapat mencatat data teknis seperti alamat IP sesuai kebijakan GitHub. Halaman depan di Blogger mengikuti kebijakan Google.

## Hak cipta

- Teks Alkitab dan dokumen Gereja tetap milik pemegang hak ciptanya masing-masing, dan tidak boleh disalin ulang dari proyek ini tanpa izin mereka.
- Dokumen Gereja akan dicantumkan dengan sumber dan tautan resminya. Teks penuh hanya dimuat jika diizinkan.
- Lisensi untuk kode program belum ditentukan.

Jika Anda pemegang hak dan ada materi yang perlu diperbaiki atau diturunkan, silakan buka **Issues** di repo ini. Permintaan akan segera ditindaklanjuti.

## Melaporkan kesalahan

Buka **Issues**, lalu tulis nama kitab, pasal, ayat, dan apa yang keliru.

## Catatan pembuatan

Kerangka kode dan dokumentasi awal disusun dengan bantuan AI (Claude), lalu dipasang dan dikelola oleh pemilik repo.