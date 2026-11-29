-- V2 scaffold: stable registry, aliases, private preferences, and audit.
-- Review and execute in Supabase SQL Editor only after backup.
create extension if not exists pgcrypto;
create table if not exists public.archive_registry (
 id text primary key, entity_type text not null, canonical_title text not null,
 title_key text not null, status text not null default 'Confirmado',
 is_published boolean not null default true, payload jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now(), updated_by uuid references auth.users(id)
);
create table if not exists public.archive_title_aliases (
 alias_key text primary key, record_id text not null references public.archive_registry(id) on delete cascade,
 alias_title text not null, created_at timestamptz not null default now()
);
create table if not exists public.archive_user_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 preferences jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
create table if not exists public.archive_audit_v2 (
 id uuid primary key default gen_random_uuid(), record_id text, operation text not null,
 summary text not null default '', occurred_at timestamptz not null default now(), actor uuid references auth.users(id)
);
create index if not exists archive_registry_title_idx on public.archive_registry(title_key);
create index if not exists archive_registry_type_idx on public.archive_registry(entity_type);
create index if not exists archive_registry_updated_idx on public.archive_registry(updated_at desc);

alter table public.archive_registry enable row level security;
alter table public.archive_title_aliases enable row level security;
alter table public.archive_user_preferences enable row level security;
alter table public.archive_audit_v2 enable row level security;
-- Public may read only published registry records; admins write.
drop policy if exists registry_public_read on public.archive_registry;
create policy registry_public_read on public.archive_registry for select to anon, authenticated using (is_published=true or exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));
drop policy if exists registry_admin_write on public.archive_registry;
create policy registry_admin_write on public.archive_registry for all to authenticated using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid())) with check (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));
drop policy if exists aliases_public_read on public.archive_title_aliases;
create policy aliases_public_read on public.archive_title_aliases for select to anon, authenticated using (exists(select 1 from public.archive_registry r where r.id=archive_title_aliases.record_id and r.is_published=true));
drop policy if exists aliases_owner_read on public.archive_title_aliases;
create policy aliases_owner_read on public.archive_title_aliases for select to authenticated using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));
drop policy if exists aliases_admin_write on public.archive_title_aliases;
create policy aliases_admin_write on public.archive_title_aliases for all to authenticated using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid())) with check (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));
drop policy if exists prefs_owner_only on public.archive_user_preferences;
create policy prefs_owner_only on public.archive_user_preferences for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
drop policy if exists audit_admin_only on public.archive_audit_v2;
create policy audit_admin_only on public.archive_audit_v2 for select to authenticated using (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));
drop policy if exists audit_admin_insert on public.archive_audit_v2;
create policy audit_admin_insert on public.archive_audit_v2 for insert to authenticated with check (exists(select 1 from public.archive_admins a where a.user_id=auth.uid()));
grant select on public.archive_registry, public.archive_title_aliases to anon, authenticated;
grant insert,update,delete on public.archive_registry, public.archive_title_aliases to authenticated;
grant select,insert,update,delete on public.archive_user_preferences to authenticated;
grant select,insert on public.archive_audit_v2 to authenticated;
-- Enable realtime for registry. Check publication membership before running if already present.
do $$ begin alter publication supabase_realtime add table public.archive_registry; exception when duplicate_object then null; when others then null; end $$;
