-- V2.0: libro de relaciones, procedencia, revisiones y archivos privados.
-- Ejecutar después de schema.sql, migration_universal_editor.sql y migration_v2_registry_realtime.sql.
-- Esta migración es idempotente. No inserta canon ni crea una cuenta administradora.
create extension if not exists pgcrypto;

create table if not exists public.archive_relations_v2 (
  id text primary key,
  source_record_id text not null,
  target_record_id text not null,
  relation_type text not null,
  status text not null default 'Pendiente',
  provenance text not null default '',
  evidence text not null default '',
  is_published boolean not null default false,
  is_deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id),
  constraint archive_relations_v2_distinct_nodes check (source_record_id <> target_record_id),
  constraint archive_relations_v2_status check (status in ('Confirmado','Pendiente','Propuesta','Interpretativo','Histórico','Descartado'))
);
create index if not exists archive_relations_v2_source_idx on public.archive_relations_v2(source_record_id);
create index if not exists archive_relations_v2_target_idx on public.archive_relations_v2(target_record_id);
create index if not exists archive_relations_v2_status_idx on public.archive_relations_v2(status);

create table if not exists public.archive_sources_v2 (
  id text primary key,
  title text not null,
  source_type text not null default 'Documento interno',
  url text not null default '',
  citation text not null default '',
  notes text not null default '',
  license text not null default '',
  provenance text not null default '',
  status text not null default 'Pendiente',
  is_published boolean not null default false,
  is_deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id),
  constraint archive_sources_v2_status check (status in ('Confirmado','Pendiente','Propuesta','Interpretativo','Histórico','Descartado'))
);
create index if not exists archive_sources_v2_title_idx on public.archive_sources_v2(lower(title));

create table if not exists public.archive_revision_snapshots_v2 (
  id uuid primary key default gen_random_uuid(),
  workspace text not null default 'archive',
  label text not null default 'Snapshot',
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

alter table public.archive_relations_v2 enable row level security;
alter table public.archive_sources_v2 enable row level security;
alter table public.archive_revision_snapshots_v2 enable row level security;

drop policy if exists archive_relations_v2_public_read on public.archive_relations_v2;
create policy archive_relations_v2_public_read on public.archive_relations_v2
  for select to anon, authenticated using (is_published = true and is_deleted = false);
drop policy if exists archive_relations_v2_owner_read on public.archive_relations_v2;
create policy archive_relations_v2_owner_read on public.archive_relations_v2
  for select to authenticated using (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));
drop policy if exists archive_relations_v2_owner_write on public.archive_relations_v2;
create policy archive_relations_v2_owner_write on public.archive_relations_v2
  for all to authenticated using (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()))
  with check (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));

drop policy if exists archive_sources_v2_public_read on public.archive_sources_v2;
create policy archive_sources_v2_public_read on public.archive_sources_v2
  for select to anon, authenticated using (is_published = true and is_deleted = false);
drop policy if exists archive_sources_v2_owner_read on public.archive_sources_v2;
create policy archive_sources_v2_owner_read on public.archive_sources_v2
  for select to authenticated using (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));
drop policy if exists archive_sources_v2_owner_write on public.archive_sources_v2;
create policy archive_sources_v2_owner_write on public.archive_sources_v2
  for all to authenticated using (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()))
  with check (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));

drop policy if exists archive_snapshots_owner_only on public.archive_revision_snapshots_v2;
create policy archive_snapshots_owner_only on public.archive_revision_snapshots_v2
  for all to authenticated using (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()))
  with check (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));

grant select on public.archive_relations_v2, public.archive_sources_v2 to anon, authenticated;
grant insert, update, delete on public.archive_relations_v2, public.archive_sources_v2 to authenticated;
grant select, insert, update, delete on public.archive_revision_snapshots_v2 to authenticated;

do $$ begin alter publication supabase_realtime add table public.archive_relations_v2; exception when duplicate_object then null; when others then null; end $$;
do $$ begin alter publication supabase_realtime add table public.archive_sources_v2; exception when duplicate_object then null; when others then null; end $$;

-- Almacenamiento privado separado de los recursos publicados. Las claves de service_role
-- nunca deben utilizarse desde el navegador.
insert into storage.buckets (id, name, public)
values ('archive-private', 'archive-private', false)
on conflict (id) do nothing;

drop policy if exists archive_private_owner_select on storage.objects;
create policy archive_private_owner_select on storage.objects for select to authenticated
  using (bucket_id = 'archive-private' and exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));
drop policy if exists archive_private_owner_insert on storage.objects;
create policy archive_private_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'archive-private' and exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));
drop policy if exists archive_private_owner_update on storage.objects;
create policy archive_private_owner_update on storage.objects for update to authenticated
  using (bucket_id = 'archive-private' and exists(select 1 from public.archive_admins a where a.user_id = auth.uid()))
  with check (bucket_id = 'archive-private' and exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));
drop policy if exists archive_private_owner_delete on storage.objects;
create policy archive_private_owner_delete on storage.objects for delete to authenticated
  using (bucket_id = 'archive-private' and exists(select 1 from public.archive_admins a where a.user_id = auth.uid()));
