-- STAGING project only: zuzjpgmmszztlcstulgd. Do not put in production migration chain.
-- No customer data, identifiers, text, tokens or spend receipts. Atomic hard attempt ceiling.
begin;
create table public.sunshine5_beta_model_budget (
  singleton boolean primary key default true check (singleton),
  attempts integer not null default 0 check (attempts between 0 and 20),
  utc_day date not null default (current_timestamp at time zone 'UTC')::date,
  day_attempts integer not null default 0 check (day_attempts between 0 and 6)
);
alter table public.sunshine5_beta_model_budget enable row level security;
revoke all on public.sunshine5_beta_model_budget from public, anon, authenticated;
grant select, update on public.sunshine5_beta_model_budget to service_role;
insert into public.sunshine5_beta_model_budget(singleton) values(true);
create function public.sunshine5_beta_reserve_attempt()
returns boolean
language sql volatile security invoker set search_path = ''
as $$
  with reserved as (
    update public.sunshine5_beta_model_budget
       set attempts = attempts + 1,
           day_attempts = case when utc_day = (current_timestamp at time zone 'UTC')::date then day_attempts + 1 else 1 end,
           utc_day = (current_timestamp at time zone 'UTC')::date
     where singleton = true and attempts < 20
       and (utc_day <> (current_timestamp at time zone 'UTC')::date or day_attempts < 6)
     returning 1
  )
  select exists (select 1 from reserved);
$$;
revoke all on function public.sunshine5_beta_reserve_attempt() from public, anon, authenticated;
grant execute on function public.sunshine5_beta_reserve_attempt() to service_role;
commit;
