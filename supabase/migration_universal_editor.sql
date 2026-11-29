-- AURION V2.2 — Migración base del Editor Universal (conserva su identidad histórica)
-- Ejecutar UNA VEZ en un proyecto Supabase que ya tenga schema.sql.
-- No elimina tablas ni registros existentes. La escritura exige ser miembro de archive_admins.

create table if not exists public.archive_records (
  id text primary key,
  record_type text not null,
  source_id text,
  title text not null,
  content text not null default '',
  status text not null default 'Pendiente',
  is_published boolean not null default false,
  is_deleted boolean not null default false,
  position integer not null default 0,
  tags text[] not null default '{}'::text[],
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

alter table public.archive_records add column if not exists source_id text;
alter table public.archive_records add column if not exists is_published boolean not null default false;
alter table public.archive_records add column if not exists is_deleted boolean not null default false;
alter table public.archive_records add column if not exists position integer not null default 0;
alter table public.archive_records add column if not exists tags text[] not null default '{}'::text[];
alter table public.archive_records add column if not exists payload jsonb not null default '{}'::jsonb;
alter table public.archive_records add column if not exists created_by uuid references auth.users(id);
alter table public.archive_records add column if not exists updated_by uuid references auth.users(id);

create unique index if not exists archive_records_source_unique
  on public.archive_records(record_type,source_id) where source_id is not null;
create index if not exists archive_records_type_updated_idx
  on public.archive_records(record_type,updated_at desc);
create index if not exists archive_records_public_idx
  on public.archive_records(is_published,is_deleted,record_type);

create table if not exists public.archive_record_revisions (
  id uuid primary key default gen_random_uuid(),
  record_id text not null,
  operation text not null default 'UPDATE',
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id),
  record_snapshot jsonb not null
);
create index if not exists archive_record_revisions_record_idx
  on public.archive_record_revisions(record_id,changed_at desc);

alter table public.archive_records enable row level security;
alter table public.archive_record_revisions enable row level security;
grant select on public.archive_records to anon,authenticated;
grant insert,update,delete on public.archive_records to authenticated;
grant select on public.archive_record_revisions to authenticated;

-- Los visitantes leen elementos publicados. También reciben tombstones de registros base (source_id)
-- para ocultar libros/capítulos/fichas archivados del índice estático en todos los dispositivos;
-- esos datos base ya forman parte del paquete web público. Los registros personalizados eliminados
-- y los borradores privados siguen fuera de la lectura anónima. El administrador puede leer todos.
drop policy if exists "public read published archive records" on public.archive_records;
create policy "public read published archive records" on public.archive_records
  for select to anon,authenticated
  using (is_published=true and (is_deleted=false or source_id is not null));
drop policy if exists "admins manage universal archive records" on public.archive_records;
create policy "admins manage universal archive records" on public.archive_records
  for all to authenticated
  using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()))
  with check (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));

drop policy if exists "admins read universal record revisions" on public.archive_record_revisions;
create policy "admins read universal record revisions" on public.archive_record_revisions
  for select to authenticated
  using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));

create or replace function public.archive_snapshot_record_revision()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.archive_record_revisions(record_id,operation,changed_at,changed_by,record_snapshot)
  values (old.id, case when tg_op='DELETE' then 'DELETE' else 'UPDATE' end, now(), auth.uid(), to_jsonb(old));
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;

drop trigger if exists archive_records_revision_before_update on public.archive_records;
create trigger archive_records_revision_before_update
  before update on public.archive_records
  for each row execute function public.archive_snapshot_record_revision();
drop trigger if exists archive_records_revision_before_delete on public.archive_records;
create trigger archive_records_revision_before_delete
  before delete on public.archive_records
  for each row execute function public.archive_snapshot_record_revision();

-- Activa Realtime si la publicación está disponible; no falla si ya estaba añadida.
do $$
begin
  alter publication supabase_realtime add table public.archive_records;
exception
  when duplicate_object then null;
  when undefined_object then null;
  when insufficient_privilege then null;
end $$;

comment on table public.archive_records is 'Registro universal de contenido editable del Archivo del Equilibrio; payload JSONB admite campos arbitrarios y revisables.';
comment on table public.archive_record_revisions is 'Snapshots de versiones anteriores de registros universales para auditoría y recuperación.';

-- Publicación controlada y papelera compartida para capítulos y apartados.
alter table public.archive_content_edits
  add column if not exists is_published boolean not null default true;

alter table public.archive_sections
  add column if not exists is_published boolean not null default true,
  add column if not exists is_deleted boolean not null default false,
  add column if not exists updated_by uuid references auth.users(id);

-- El editor editorial admite seis estados. Amplía las restricciones heredadas de las tablas base.
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid='public.archive_content_edits'::regclass
      and contype='c' and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.archive_content_edits drop constraint %I',c.conname);
  end loop;
  for c in
    select conname from pg_constraint
    where conrelid='public.archive_sections'::regclass
      and contype='c' and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.archive_sections drop constraint %I',c.conname);
  end loop;
end $$;

alter table public.archive_content_edits
  add constraint archive_content_edits_status_allowed
  check (status in ('Confirmado','Pendiente','Interpretativo','Propuesta','Histórico','Descartado'));
alter table public.archive_sections
  add constraint archive_sections_status_allowed
  check (status in ('Confirmado','Pendiente','Interpretativo','Propuesta','Histórico','Descartado'));

create index if not exists archive_sections_visibility_idx
  on public.archive_sections(is_published,is_deleted,book_id,chapter_id);

-- El contenido público solo puede leer ediciones publicadas y apartados no eliminados.
drop policy if exists "public can read chapter edits" on public.archive_content_edits;
create policy "public can read chapter edits" on public.archive_content_edits
  for select to anon,authenticated using (is_published=true);

drop policy if exists "public can read extra sections" on public.archive_sections;
create policy "public can read extra sections" on public.archive_sections
  for select to anon,authenticated using (is_published=true and is_deleted=false);

-- Historial remoto de capítulos y apartados, además del historial universal ya creado.
create table if not exists public.archive_content_revisions (
  id uuid primary key default gen_random_uuid(),
  chapter_id text not null,
  operation text not null default 'UPDATE',
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id),
  snapshot jsonb not null
);
create index if not exists archive_content_revisions_chapter_idx
  on public.archive_content_revisions(chapter_id,changed_at desc);

create table if not exists public.archive_section_revisions (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null,
  operation text not null default 'UPDATE',
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id),
  snapshot jsonb not null
);
create index if not exists archive_section_revisions_section_idx
  on public.archive_section_revisions(section_id,changed_at desc);

alter table public.archive_content_revisions enable row level security;
alter table public.archive_section_revisions enable row level security;
grant select on public.archive_content_revisions,public.archive_section_revisions to authenticated;

drop policy if exists "admins read chapter revisions" on public.archive_content_revisions;
create policy "admins read chapter revisions" on public.archive_content_revisions
  for select to authenticated using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));
drop policy if exists "admins read section revisions" on public.archive_section_revisions;
create policy "admins read section revisions" on public.archive_section_revisions
  for select to authenticated using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));

create or replace function public.archive_snapshot_chapter_edit()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.archive_content_revisions(chapter_id,operation,changed_at,changed_by,snapshot)
  values(old.chapter_id,case when tg_op='DELETE' then 'DELETE' else 'UPDATE' end,now(),auth.uid(),to_jsonb(old));
  if tg_op='DELETE' then return old; end if;
  return new;
end;$$;

drop trigger if exists archive_content_edit_revision_before_update on public.archive_content_edits;
create trigger archive_content_edit_revision_before_update before update on public.archive_content_edits
  for each row execute function public.archive_snapshot_chapter_edit();
drop trigger if exists archive_content_edit_revision_before_delete on public.archive_content_edits;
create trigger archive_content_edit_revision_before_delete before delete on public.archive_content_edits
  for each row execute function public.archive_snapshot_chapter_edit();

create or replace function public.archive_snapshot_section()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.archive_section_revisions(section_id,operation,changed_at,changed_by,snapshot)
  values(old.id,case when tg_op='DELETE' then 'DELETE' else 'UPDATE' end,now(),auth.uid(),to_jsonb(old));
  if tg_op='DELETE' then return old; end if;
  return new;
end;$$;

drop trigger if exists archive_section_revision_before_update on public.archive_sections;
create trigger archive_section_revision_before_update before update on public.archive_sections
  for each row execute function public.archive_snapshot_section();
drop trigger if exists archive_section_revision_before_delete on public.archive_sections;
create trigger archive_section_revision_before_delete before delete on public.archive_sections
  for each row execute function public.archive_snapshot_section();


-- Metadatos compartidos con visibilidad y papelera recuperable para recursos multimedia.
alter table public.archive_media
  add column if not exists is_published boolean not null default true,
  add column if not exists is_deleted boolean not null default false,
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists updated_by uuid references auth.users(id);

create index if not exists archive_media_visibility_idx
  on public.archive_media(is_published,is_deleted,created_at desc);

create table if not exists public.archive_media_revisions (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null,
  operation text not null default 'UPDATE',
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id),
  snapshot jsonb not null
);
create index if not exists archive_media_revisions_media_idx
  on public.archive_media_revisions(media_id,changed_at desc);

alter table public.archive_media_revisions enable row level security;
grant select on public.archive_media_revisions to authenticated;
drop policy if exists "admins read media revisions" on public.archive_media_revisions;
create policy "admins read media revisions" on public.archive_media_revisions
  for select to authenticated using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));

create or replace function public.archive_snapshot_media()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.archive_media_revisions(media_id,operation,changed_at,changed_by,snapshot)
  values(old.id,case when tg_op='DELETE' then 'DELETE' else 'UPDATE' end,now(),auth.uid(),to_jsonb(old));
  if tg_op='DELETE' then return old; end if;
  return new;
end;$$;

drop trigger if exists archive_media_revision_before_update on public.archive_media;
create trigger archive_media_revision_before_update before update on public.archive_media
  for each row execute function public.archive_snapshot_media();
drop trigger if exists archive_media_revision_before_delete on public.archive_media;
create trigger archive_media_revision_before_delete before delete on public.archive_media
  for each row execute function public.archive_snapshot_media();

drop policy if exists "public can read media metadata" on public.archive_media;
create policy "public can read media metadata" on public.archive_media
  for select to anon,authenticated using (is_published=true and is_deleted=false);

-- Realtime para que cambios compartidos se reflejen en otros dispositivos.
do $$
begin
  alter publication supabase_realtime add table public.archive_content_edits;
exception when duplicate_object then null; when undefined_object then null; when insufficient_privilege then null; end $$;
do $$
begin
  alter publication supabase_realtime add table public.archive_sections;
exception when duplicate_object then null; when undefined_object then null; when insufficient_privilege then null; end $$;
do $$
begin
  alter publication supabase_realtime add table public.archive_media;
exception when duplicate_object then null; when undefined_object then null; when insufficient_privilege then null; end $$;
