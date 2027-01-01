# Perpustakaan Iman Katolik

Web ringan untuk membaca Kitab Suci, menelusuri dokumen dan ajaran Gereja, dan saling meneguhkan. Bisa dipasang di layar HP dan dibuka offline setelah pernah dimuat.

**Situs:** https://tfrmr.github.io/perpustakaan-iman-katolik/

## Penting dibaca

- **Bukan situs resmi Gereja.** Ini prakarsa pribadi, tidak mewakili atau disahkan Takhta Suci, KWI, keuskupan, LAI, maupun LBI.
- **Teks Alkitab di situs publik masih teks contoh.** Terjemahan Baru (© LAI) dan Deuterokanonika (© LBI) tidak dimuat karena belum ada izin tertulis.
- **Bukan rujukan resmi.** Ringkasan topik dan dokumen disusun dengan bantuan AI, belum diperiksa imam atau katekis. Nomor paragraf bisa keliru. Kutip dari sumber resminya.
- **Bukan pengganti pendampingan.** Untuk pergumulan iman atau pribadi, bicaralah dengan imam, pendamping rohani, atau tenaga profesional.

## Fitur

| Menu | Isi |
| --- | --- |
| **Ayat** | Geser ayat ala video pendek (Untuk Anda atau Lanjutkan), suka, komentar, dan dibacakan suara perangkat |
| **Kitab Suci** | Pilih kitab dan pasal, pencarian toleran salah ketik, bacaan liturgi, ayat harian dan suasana hati, jurnal dan highlight, Mode Fokus, Peta Bacaan |
| **Dokumen** | Katalog dokumen Gereja dengan tautan sumber, pengantar Wikipedia, dan indeks topik (termasuk AI dan inkulturasi) |
| **Profil** | Akun username dan PIN, teman, pesan teks, ayat pegangan, intensi doa |

Membaca tidak memerlukan akun.

## Susunan berkas

| Berkas | Kegunaan |
| --- | --- |
| `index.html`, `style.css`, `app.js` | Kerangka, tampilan, pembaca |
| `app-mode.js`, `alamat.js`, `manifest.json`, `ikon-*.png` | Menu bawah, alamat per menu, pasang ke layar |
| `cari.js`, `tombol.js` | Pencarian |
| `harian.js`, `jurnal.js`, `fokus.js`, `radio.js`, `petunjuk.js` | Fitur membaca |
| `katalog.js`, `indeks.js` | Dokumen dan topik |
| `komunitas.js`, `config.js` | Akun dan komunitas |
| `sw.js` | Simpanan offline |
| `data/` | Data publik: contoh ayat, liturgi, dokumen, topik, kamus |
| `*.sql` | Struktur dan aturan keamanan Supabase |
| `*.py` | Alat pengolah data |

`data-lokal/` berisi data pribadi di komputer sendiri dan tidak ikut Git.

## Menjalankan di komputer

```bash
git clone git@github.com:TFRMR/perpustakaan-iman-katolik.git
cd perpustakaan-iman-katolik
python3 pecah_data.py lokasi/alkitab.json   # dari berkas milik sendiri
python3 rapikan_teks.py --tulis
python3 -m http.server 8000
```

Buka `http://localhost:8000`. Tanpa berkas Alkitab sendiri, jalankan `python3 pecah_data.py` lalu `cp -r data/. data-lokal/` untuk memakai teks contoh.

## Perawatan

- **Bacaan liturgi** diperbarui otomatis tiap tanggal 20 (tab **Actions**), atau jalankan `python3 update_liturgi.py`.
- **Dokumen:** ubah `data/dokumen.json`. **Topik:** ubah `data/indeks.json`.
- **Setiap mengubah berkas web**, naikkan angka `pik-v…` di `sw.js`.
- **Sebelum push:** `git pull --no-rebase`.

## Menyambungkan Supabase

1. Di SQL Editor, jalankan berurutan: `supabase.sql`, `admin.sql`, `doa.sql`, `izin.sql`.
2. Matikan **Confirm email** pada penyedia Email.
3. Isi `config.js` dengan Project URL dan kunci **anon / publishable**. Jangan pernah memakai **service_role** atau **secret**.
4. Daftar lewat web, lalu jadikan akun pengelola:

```sql
insert into public.pik_pengelola select id from public.pik_profiles where username = 'nama_anda';
```

Rincian ada di `PANDUAN-SUPABASE.md`.

## Privasi

| Data | Siapa yang bisa melihat |
| --- | --- |
| Username, foto, ayat pegangan dan alasannya, komentar | **Siapa saja**, termasuk tamu |
| Intensi doa | Teman atau semua yang masuk (sesuai pilihan), dan pengelola |
| Daftar pendoa | Pemilik intensi |
| Pesan | Pengirim dan penerima. **Tidak terenkripsi ujung ke ujung**, pemilik basis data secara teknis bisa membacanya |
| Peta bacaan | Pemilik akun, tersimpan di Supabase |
| Jurnal dan highlight | Hanya di perangkat Anda |

- PIN 6 angka itu lemah. Jangan pakai PIN ATM. PIN yang lupa tidak bisa dipulihkan sendiri.
- Akun bisa dihapus di **Pengaturan**, beserta datanya.
- Tidak ada iklan atau pelacak dari proyek ini. GitHub, Supabase, Google Fonts, dan jsDelivr dapat mencatat data teknis sesuai kebijakan masing-masing.

## Etika komunitas

Saling menghormati, tidak menyebar nama atau penyakit orang lain tanpa izin, dan tidak menghakimi. Gunakan **Lapor** atau **Blokir** bila perlu. Pengelola dapat menghapus komentar, intensi, dan akun.

## Sumber dan hak cipta

- Teks Alkitab dan dokumen Gereja milik pemegang hak ciptanya masing-masing.
- Rujukan liturgi: doakatolik.id. Tautan dokumen: Vatican.va, imankatolik.or.id, Dokpen KWI, dan lainnya. Pengantar: Wikipedia (bukan sumber resmi).
- Lisensi kode program belum ditentukan.

Pemegang hak yang ingin ada materi diperbaiki atau diturunkan, silakan buka **Issues**. Kesalahan isi juga dilaporkan di sana.

## Catatan pembuatan

Kode dan dokumentasi awal disusun dengan bantuan AI (Claude), lalu dipasang dan dikelola oleh pemilik repo.
