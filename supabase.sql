-- Perpustakaan Iman Katolik (versi menumpang, semua berawalan pik_). Jalankan sekali.
begin;
create table public.pik_profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  avatar_url text check (avatar_url ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/pik-avatar/'),
  dibuat timestamptz not null default now()
);
create table public.pik_ayat_suka (
  user_id uuid not null default auth.uid() references public.pik_profiles on delete cascade,
  ref text not null check (length(ref) <= 60),
  primary key (user_id, ref)
);
create table public.pik_komentar (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.pik_profiles on delete cascade,
  ref text not null check (length(ref) <= 60),
  isi text not null check (length(trim(isi)) between 1 and 500),
  dibuat timestamptz not null default now()
);
create table public.pik_teman (
  dari uuid not null default auth.uid() references public.pik_profiles on delete cascade,
  ke uuid not null references public.pik_profiles on delete cascade,
  diterima boolean not null default false,
  primary key (dari, ke), check (dari <> ke)
);
create unique index pik_teman_sepasang on public.pik_teman (least(dari, ke), greatest(dari, ke));
create table public.pik_pesan (
  id bigint generated always as identity primary key,
  dari uuid not null default auth.uid() references public.pik_profiles on delete cascade,
  ke uuid not null references public.pik_profiles on delete cascade,
  isi text not null check (length(trim(isi)) between 1 and 1000),
  dibuat timestamptz not null default now()
);
create table public.pik_blokir (
  user_id uuid not null default auth.uid() references public.pik_profiles on delete cascade,
  target uuid not null references public.pik_profiles on delete cascade,
  primary key (user_id, target)
);
create table public.pik_laporan (
  id bigint generated always as identity primary key,
  pelapor uuid not null default auth.uid() references public.pik_profiles on delete cascade,
  komentar_id bigint not null references public.pik_komentar on delete cascade,
  dibuat timestamptz not null default now()
);
create table public.pik_progres (
  user_id uuid primary key default auth.uid() references public.pik_profiles on delete cascade,
  data jsonb not null default '{}' check (pg_column_size(data) < 1000000)
);

-- Fungsi bantu
create function public.pik_diblokir(a uuid, b uuid) returns boolean language sql security definer set search_path = '' as
$$ select exists (select 1 from public.pik_blokir where (user_id = a and target = b) or (user_id = b and target = a)) $$;
create function public.pik_berteman(a uuid, b uuid) returns boolean language sql security definer set search_path = '' as
$$ select exists (select 1 from public.pik_teman where diterima and ((dari = a and ke = b) or (dari = b and ke = a))) $$;
create function public.pik_email_masuk(nama text) returns text language sql security definer set search_path = '' as
$$ select u.email::text from auth.users u join public.pik_profiles p on p.id = u.id where p.username = lower(nama) $$;
create function public.pik_hapus_akun() returns void language sql security definer set search_path = '' as
$$ delete from auth.users where id = auth.uid() and exists (select 1 from public.pik_profiles where id = auth.uid()) $$;
revoke execute on function public.pik_hapus_akun() from public, anon;
grant execute on function public.pik_hapus_akun() to authenticated;

-- Profil dibuat otomatis saat daftar
create function public.pik_buat_profil() returns trigger language plpgsql security definer set search_path = '' as
$$ begin
  if new.raw_user_meta_data->>'app' = 'pik' then   -- akun aplikasi lain dibiarkan
    insert into public.pik_profiles (id, username) values (new.id, lower(new.raw_user_meta_data->>'username'));
  end if;
  return new;
end $$;
create trigger pik_setelah_daftar after insert on auth.users for each row execute function public.pik_buat_profil();

-- Keamanan baris (RLS)
alter table public.pik_profiles enable row level security;
alter table public.pik_ayat_suka enable row level security;
alter table public.pik_komentar enable row level security;
alter table public.pik_teman enable row level security;
alter table public.pik_pesan enable row level security;
alter table public.pik_blokir enable row level security;
alter table public.pik_laporan enable row level security;
alter table public.pik_progres enable row level security;

create policy lihat on public.pik_profiles for select using (true);
create policy ubah on public.pik_profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.pik_profiles from anon, authenticated;
grant update (username, avatar_url) on public.pik_profiles to authenticated;

create policy lihat on public.pik_ayat_suka for select using (true);
create policy tambah on public.pik_ayat_suka for insert to authenticated with check (user_id = auth.uid());
create policy hapus on public.pik_ayat_suka for delete to authenticated using (user_id = auth.uid());

create policy lihat on public.pik_komentar for select using (auth.uid() is null or not public.pik_diblokir(auth.uid(), user_id));
create policy tambah on public.pik_komentar for insert to authenticated with check (user_id = auth.uid());
create policy hapus on public.pik_komentar for delete to authenticated using (user_id = auth.uid());

create policy lihat on public.pik_teman for select to authenticated using (auth.uid() in (dari, ke));
create policy minta on public.pik_teman for insert to authenticated with check (dari = auth.uid() and not diterima and not public.pik_diblokir(dari, ke));
create policy terima on public.pik_teman for update to authenticated using (ke = auth.uid()) with check (ke = auth.uid());
create policy hapus on public.pik_teman for delete to authenticated using (auth.uid() in (dari, ke));
revoke update on public.pik_teman from anon, authenticated;
grant update (diterima) on public.pik_teman to authenticated;

create policy lihat on public.pik_pesan for select to authenticated using (auth.uid() in (dari, ke));
create policy kirim on public.pik_pesan for insert to authenticated
  with check (dari = auth.uid() and public.pik_berteman(dari, ke) and not public.pik_diblokir(dari, ke));

create policy milik on public.pik_blokir for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy lapor on public.pik_laporan for insert to authenticated with check (pelapor = auth.uid());
create policy milik on public.pik_progres for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Foto avatar
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pik-avatar', 'pik-avatar', true, 102400, array['image/jpeg']);
create policy pik_avatar_lihat on storage.objects for select to authenticated using (bucket_id = 'pik-avatar' and (storage.foldername(name))[1] = auth.uid()::text);
create policy pik_avatar_unggah on storage.objects for insert to authenticated with check (bucket_id = 'pik-avatar' and (storage.foldername(name))[1] = auth.uid()::text);
create policy pik_avatar_ganti on storage.objects for update to authenticated using (bucket_id = 'pik-avatar' and (storage.foldername(name))[1] = auth.uid()::text);
create policy pik_avatar_hapus on storage.objects for delete to authenticated using (bucket_id = 'pik-avatar' and (storage.foldername(name))[1] = auth.uid()::text);
commit;
