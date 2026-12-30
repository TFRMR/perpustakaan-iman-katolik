# Menyambungkan Supabase

## 1. Pilih proyek yang ditumpangi
Pilih proyek yang datanya **paling tidak sensitif** (hindari yang menyimpan saldo, dompet, atau alamat).
Akun perpustakaan akan berstatus `authenticated` di proyek itu, jadi cek dulu aturan lamanya:

    select schemaname, tablename, policyname, roles, qual from pg_policies
    where roles && array['authenticated','public']::name[];
    select tablename from pg_tables where schemaname = 'public' and not rowsecurity;

Aturan yang mengizinkan semua pengguna masuk (qual `true`) dan tabel tanpa RLS berarti data itu bisa
dibaca akun perpustakaan juga. Pengaturan "Confirm email" di bawah berlaku untuk seluruh proyek.

## 2. Jalankan SQL
**SQL Editor** > **New query**, tempel seluruh isi `supabase.sql`, lalu **Run**. Harus muncul "Success". Jalankan sekali saja.

## 3. Atur login
**Authentication** > pengaturan penyedia **Email**: **matikan "Confirm email"**, lalu simpan. Panjang sandi minimal biarkan 6.

## 4. Isi config.js
**Project Settings** > **API** (atau **API Keys**). Salin **Project URL** dan kunci **anon / publishable**.

    window.PIK = { url: 'https://xxxx.supabase.co', key: 'kunci-anon-anda' };

Jangan pernah menaruh kunci **service_role** atau **secret** di sini atau di GitHub.

## 5. Coba
`python3 -m http.server 8000`, buka tab **Komunitas**, daftar dua akun (satu di jendela penyamaran),
tambah teman, terima, kirim pesan. Lalu buka **Mode Fokus**, sukai dan komentari satu ayat.

## Mengelola komunitas
- Laporan komentar: **Table Editor** > `pik_laporan`. Hapus komentar di tabel `pik_komentar`.
- Akun bermasalah atau lupa PIN: **Authentication** > **Users**.

## Yang perlu diketahui
- PIN 6 angka itu lemah. Jangan dipakai untuk data penting.
- Pengelola proyek bisa membaca pesan. Beri tahu anggota.
- Jurnal pribadi tidak diunggah, tetap di perangkat.
- Proyek Supabase gratis dapat dijeda bila lama tidak dipakai.
