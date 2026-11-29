-- AURION AI guardrails. No guarda prompts ni respuestas, solo metadatos de consumo.
create table if not exists public.archive_ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  specialist text not null,
  provider text not null,
  model text not null,
  input_tokens integer not null default 0 check (input_tokens >= 0),
  output_tokens integer not null default 0 check (output_tokens >= 0),
  estimated_cost_cop numeric(14,4) not null default 0 check (estimated_cost_cop >= 0),
  status text not null default 'reserved' check (status in ('reserved','completed','provider_error','budget_overrun')),
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists archive_ai_usage_user_date_idx on public.archive_ai_usage(user_id, created_at desc);
alter table public.archive_ai_usage enable row level security;
drop policy if exists archive_ai_usage_owner_read on public.archive_ai_usage;
create policy archive_ai_usage_owner_read on public.archive_ai_usage for select to authenticated
  using (exists(select 1 from public.archive_admins a where a.user_id = auth.uid()) and user_id = auth.uid());
grant select on public.archive_ai_usage to authenticated;
revoke insert, update, delete on public.archive_ai_usage from anon, authenticated;

create or replace function public.archive_ai_reserve_request(
  p_specialist text, p_provider text, p_model text,
  p_estimated_cost_cop numeric, p_monthly_budget_cop numeric,
  p_daily_limit integer
) returns uuid
language plpgsql security definer set search_path = public, auth
as $$
declare
  requester uuid := auth.uid();
  daily_count integer;
  month_reserved numeric(14,4);
  request_id uuid;
begin
  if requester is null then raise exception 'Se requiere una sesión autenticada.'; end if;
  if not exists(select 1 from public.archive_admins a where a.user_id = requester) then raise exception 'Solo la cuenta propietaria puede reservar uso de IA.'; end if;
  if p_estimated_cost_cop <= 0 or p_monthly_budget_cop <= 0 or p_daily_limit < 1 then raise exception 'Guardrails de presupuesto incompletos.'; end if;
  perform pg_advisory_xact_lock(hashtextextended(requester::text, 0));
  select count(*) into daily_count from public.archive_ai_usage
    where user_id = requester and created_at >= date_trunc('day', now()) and status <> 'provider_error';
  if daily_count >= p_daily_limit then raise exception 'Se alcanzó el límite diario de solicitudes de IA.'; end if;
  select coalesce(sum(estimated_cost_cop),0) into month_reserved from public.archive_ai_usage
    where user_id = requester and created_at >= date_trunc('month', now()) and status <> 'provider_error';
  if month_reserved + p_estimated_cost_cop > p_monthly_budget_cop then raise exception 'La reserva estimada superaría el presupuesto mensual autorizado.'; end if;
  insert into public.archive_ai_usage(user_id,specialist,provider,model,estimated_cost_cop,status)
    values(requester,left(p_specialist,40),left(p_provider,80),left(p_model,120),p_estimated_cost_cop,'reserved')
    returning id into request_id;
  return request_id;
end;
$$;
revoke all on function public.archive_ai_reserve_request(text,text,text,numeric,numeric,integer) from public;
grant execute on function public.archive_ai_reserve_request(text,text,text,numeric,numeric,integer) to authenticated;

create or replace function public.archive_ai_finalize_request(
  p_request_id uuid, p_input_tokens integer, p_output_tokens integer,
  p_actual_cost_cop numeric, p_status text
) returns void
language plpgsql security definer set search_path = public, auth
as $$
declare requester uuid := auth.uid();
begin
  if requester is null or not exists(select 1 from public.archive_admins a where a.user_id = requester) then raise exception 'No autorizado.'; end if;
  if p_status not in ('completed','provider_error','budget_overrun') then raise exception 'Estado de finalización no válido.'; end if;
  perform pg_advisory_xact_lock(hashtextextended(requester::text, 0));
  update public.archive_ai_usage set
    input_tokens = greatest(0,p_input_tokens), output_tokens = greatest(0,p_output_tokens),
    estimated_cost_cop = case when p_status='provider_error' then 0 else greatest(0,p_actual_cost_cop) end,
    status = p_status, finished_at = now()
  where id = p_request_id and user_id = requester and status = 'reserved';
  if not found then raise exception 'No se encontró una reserva de IA activa para esta cuenta.'; end if;
end;
$$;
revoke all on function public.archive_ai_finalize_request(uuid,integer,integer,numeric,text) from public;
grant execute on function public.archive_ai_finalize_request(uuid,integer,integer,numeric,text) to authenticated;
