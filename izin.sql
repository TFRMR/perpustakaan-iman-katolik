-- Izin tambahan. Jalankan SETELAH supabase.sql, admin.sql, dan doa.sql.
-- Diperlukan di proyek yang tidak memberi izin otomatis. Aman dijalankan ulang.
grant execute on function public.pik_email_masuk(text) to anon, authenticated;
grant execute on function public.pik_diblokir(uuid, uuid) to anon, authenticated;
grant execute on function public.pik_berteman(uuid, uuid) to authenticated;
grant execute on function public.pik_saya_pengelola() to authenticated;

grant select on public.pik_profiles, public.pik_ayat_suka, public.pik_komentar, public.pik_pegangan to anon, authenticated;
grant update (username, avatar_url) on public.pik_profiles to authenticated;
grant insert, delete on public.pik_ayat_suka, public.pik_komentar to authenticated;
grant select, insert, delete on public.pik_teman, public.pik_blokir, public.pik_laporan to authenticated;
grant update (diterima) on public.pik_teman to authenticated;
grant select, insert on public.pik_pesan to authenticated;
grant select, insert, update on public.pik_progres to authenticated;

-- Tamu boleh melihat ayat pegangan
drop policy if exists lihat_tamu on public.pik_pegangan;
create policy lihat_tamu on public.pik_pegangan for select to anon using (true);
