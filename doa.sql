-- Jalankan sekali, SETELAH supabase.sql dan admin.sql
begin;
create table public.pik_pegangan (
  user_id uuid primary key default auth.uid() references public.pik_profiles on delete cascade,
  ref text not null check (length(ref) between 3 and 40),
  alasan text not null default '' check (length(alasan) <= 140)
);
create table public.pik_intensi (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.pik_profiles on delete cascade,
  isi text not null check (length(trim(isi)) between 3 and 200),
  untuk text not null default 'teman' check (untuk in ('teman','semua')),
  dibuat timestamptz not null default now()
);
create table public.pik_doa (
  intensi_id bigint not null references public.pik_intensi on delete cascade,
  user_id uuid not null default auth.uid() references public.pik_profiles on delete cascade,
  primary key (intensi_id, user_id)
);

-- Paling banyak 3 intensi per orang
create function public.pik_batas_intensi() returns trigger language plpgsql security definer set search_path = '' as
$$ begin
  if (select count(*) from public.pik_intensi where user_id = new.user_id) >= 3 then
    raise exception 'Paling banyak 3 intensi. Hapus yang lama dulu.';
  end if;
  return new;
end $$;
create trigger pik_batas before insert on public.pik_intensi for each row execute function public.pik_batas_intensi();

alter table public.pik_pegangan enable row level security;
alter table public.pik_intensi enable row level security;
alter table public.pik_doa enable row level security;

create policy lihat on public.pik_pegangan for select to authenticated using (not public.pik_diblokir(auth.uid(), user_id));
create policy milik on public.pik_pegangan for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy lihat on public.pik_intensi for select to authenticated using (
  user_id = auth.uid() or public.pik_saya_pengelola()
  or (not public.pik_diblokir(auth.uid(), user_id) and (untuk = 'semua' or public.pik_berteman(auth.uid(), user_id))));
create policy tambah on public.pik_intensi for insert to authenticated with check (user_id = auth.uid());
create policy hapus on public.pik_intensi for delete to authenticated using (user_id = auth.uid() or public.pik_saya_pengelola());

-- Siapa yang mendoakan hanya terlihat oleh pemilik intensi (dan oleh pendoanya sendiri)
create policy lihat on public.pik_doa for select to authenticated using (
  user_id = auth.uid() or exists (select 1 from public.pik_intensi i where i.id = intensi_id and i.user_id = auth.uid()));
create policy tambah on public.pik_doa for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.pik_intensi i where i.id = intensi_id and i.user_id <> auth.uid()));
create policy hapus on public.pik_doa for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.pik_pegangan to authenticated;
grant select, insert, delete on public.pik_intensi, public.pik_doa to authenticated;
commit;
