create schema if not exists private;
create table private.secret (pin text not null);
insert into private.secret values ('CAMBIA-ESTE-PIN');

create function public.check_pin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(current_setting('request.headers', true)::json->>'x-pin'
                  = (select pin from private.secret), false) $$;

create table public.entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('place','home','wish')),
  wish_target text check (wish_target in ('place','home')),
  name text not null, date date, moment text, type text,
  price numeric(8,2) check (price >= 0),
  notes text, area text, platform text, maps_url text,
  lat double precision, lng double precision,
  photos text[] not null default '{}',
  ratings jsonb not null default '{}',
  score numeric(3,2) check (score between 0 and 5),
  created_at timestamptz not null default now());

alter table public.entries enable row level security;
create policy "leer" on public.entries for select using (true);
create policy "crear" on public.entries for insert with check (public.check_pin());
create policy "editar" on public.entries for update using (public.check_pin()) with check (public.check_pin());
create policy "borrar" on public.entries for delete using (public.check_pin());

alter publication supabase_realtime add table public.entries;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg']);
create policy "gestionar fotos" on storage.objects for all
  using (bucket_id = 'fotos' and public.check_pin())
  with check (bucket_id = 'fotos' and public.check_pin());
