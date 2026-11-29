-- AURION V2.2 — Esquema base de Supabase (identidad de migración heredada)
-- Run once in Supabase Dashboard > SQL Editor.
-- Browser code uses only the public anon/publishable key. Never put service_role in the site.

create extension if not exists pgcrypto;

create table if not exists public.archive_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.archive_content_edits (
  chapter_id text primary key,
  title text not null,
  status text not null check (status in ('Confirmado','Pendiente','Interpretativo','Propuesta','Histórico','Descartado')),
  paragraphs jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table if not exists public.archive_sections (
  id uuid primary key default gen_random_uuid(),
  book_id text not null,
  chapter_id text,
  title text not null,
  content text not null,
  status text not null default 'Pendiente' check (status in ('Confirmado','Pendiente','Interpretativo','Propuesta','Histórico','Descartado')),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

alter table public.archive_sections add column if not exists updated_by uuid references auth.users(id);

create table if not exists public.archive_media (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Recurso',
  description text not null default '',
  file_name text not null,
  mime_type text not null,
  storage_path text not null unique,
  public_url text not null,
  creator text not null default '',
  license text not null default '',
  target_type text not null default 'global' check (target_type in ('global','chapter','character')),
  target_id text,
  chapter_id text,
  book_id text,
  paragraph_index integer not null default 0,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

-- Migration safety if an earlier draft table already exists in this project.
alter table public.archive_media add column if not exists target_type text not null default 'global';
alter table public.archive_media add column if not exists target_id text;
create index if not exists archive_media_target_idx on public.archive_media(target_type,target_id,paragraph_index);
create index if not exists archive_sections_location_idx on public.archive_sections(book_id,chapter_id,position);

-- Explicit table privileges; row-level security below further restricts writes to admins.
grant select on public.archive_admins to authenticated;
grant select on public.archive_content_edits, public.archive_sections, public.archive_media to anon, authenticated;
grant insert, update, delete on public.archive_content_edits, public.archive_sections, public.archive_media to authenticated;

alter table public.archive_admins enable row level security;
alter table public.archive_content_edits enable row level security;
alter table public.archive_sections enable row level security;
alter table public.archive_media enable row level security;

-- Authenticated users can read only their own admin membership row.
drop policy if exists "admins can read own membership" on public.archive_admins;
create policy "admins can read own membership" on public.archive_admins
  for select to authenticated using (user_id = auth.uid());

-- Everyone may read published encyclopedia edits and public additions.
drop policy if exists "public can read chapter edits" on public.archive_content_edits;
create policy "public can read chapter edits" on public.archive_content_edits
  for select to anon, authenticated using (true);
drop policy if exists "admins manage chapter edits" on public.archive_content_edits;
create policy "admins manage chapter edits" on public.archive_content_edits
  for all to authenticated
  using (exists (select 1 from public.archive_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.archive_admins a where a.user_id = auth.uid()));

drop policy if exists "public can read extra sections" on public.archive_sections;
create policy "public can read extra sections" on public.archive_sections
  for select to anon, authenticated using (true);
drop policy if exists "admins manage extra sections" on public.archive_sections;
create policy "admins manage extra sections" on public.archive_sections
  for all to authenticated
  using (exists (select 1 from public.archive_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.archive_admins a where a.user_id = auth.uid()));

drop policy if exists "public can read media metadata" on public.archive_media;
create policy "public can read media metadata" on public.archive_media
  for select to anon, authenticated using (true);
drop policy if exists "admins manage media metadata" on public.archive_media;
create policy "admins manage media metadata" on public.archive_media
  for all to authenticated
  using (exists (select 1 from public.archive_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.archive_admins a where a.user_id = auth.uid()));

-- Public read bucket. Only admin members can upload, replace or delete.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('archive-media','archive-media',true,52428800,array[
  'image/png','image/jpeg','image/webp','image/gif','image/svg+xml',
  'application/pdf','application/zip','application/json','application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain','text/markdown','text/csv',
  'audio/mpeg','audio/ogg','audio/wav','audio/mp4','audio/aac','audio/webm',
  'video/mp4','video/webm'
]) on conflict (id) do update set public=true,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "public read archive media" on storage.objects;
create policy "public read archive media" on storage.objects
  for select to anon, authenticated using (bucket_id='archive-media');
drop policy if exists "admins upload archive media" on storage.objects;
create policy "admins upload archive media" on storage.objects
  for insert to authenticated
  with check (bucket_id='archive-media' and exists (select 1 from public.archive_admins a where a.user_id=auth.uid()));
drop policy if exists "admins update archive media" on storage.objects;
create policy "admins update archive media" on storage.objects
  for update to authenticated
  using (bucket_id='archive-media' and exists (select 1 from public.archive_admins a where a.user_id=auth.uid()))
  with check (bucket_id='archive-media' and exists (select 1 from public.archive_admins a where a.user_id=auth.uid()));
drop policy if exists "admins delete archive media" on storage.objects;
create policy "admins delete archive media" on storage.objects
  for delete to authenticated
  using (bucket_id='archive-media' and exists (select 1 from public.archive_admins a where a.user_id=auth.uid()));
