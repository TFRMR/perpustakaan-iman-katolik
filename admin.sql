-- Jalankan SETELAH supabase.sql. Menambah peran pengelola.
begin;
create table public.pik_pengelola (user_id uuid primary key references public.pik_profiles on delete cascade);
alter table public.pik_pengelola enable row level security;   -- tanpa aturan: hanya bisa diisi dari dashboard

create function public.pik_saya_pengelola() returns boolean language sql security definer set search_path = '' as
$$ select exists (select 1 from public.pik_pengelola where user_id = auth.uid()) $$;

create policy pengelola_hapus on public.pik_komentar for delete to authenticated using (public.pik_saya_pengelola());
create policy pengelola_lihat on public.pik_laporan for select to authenticated using (public.pik_saya_pengelola());
create policy pengelola_hapus on public.pik_laporan for delete to authenticated using (public.pik_saya_pengelola());

create function public.pik_hapus_pengguna(target uuid) returns void language plpgsql security definer set search_path = '' as
$$ begin
  if not public.pik_saya_pengelola() then raise exception 'Bukan pengelola'; end if;
  if exists (select 1 from public.pik_pengelola where user_id = target) then raise exception 'Akun pengelola tidak bisa dihapus'; end if;
  delete from auth.users where id = target and exists (select 1 from public.pik_profiles where id = target);
end $$;
revoke execute on function public.pik_hapus_pengguna(uuid) from public, anon;
grant execute on function public.pik_hapus_pengguna(uuid) to authenticated;
commit;
