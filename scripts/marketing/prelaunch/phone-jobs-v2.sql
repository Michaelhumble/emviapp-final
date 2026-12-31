-- Prelaunch only. Keep the existing endpoint and UI compatible.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.phone_gate') is null then raise exception 'Wrong project'; end if;
end$$;
create table emvi_control.intake_checks (
 checked timestamptz default clock_timestamp() not null,
 call_ref bytea primary key, outcome text not null
);
alter table emvi_control.intake_checks enable row level security;
revoke all on emvi_control.intake_checks from public,anon,authenticated,service_role;

create function emvi_control.job_v2(d jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare h jsonb:=current_setting('request.headers',true)::jsonb; result text; key text; g emvi_control.phone_gate;
begin
 if coalesce(h->>'x-call','') !~ '^call_[a-zA-Z0-9_-]{8,96}$' or length(coalesce(h->>'x-intake',''))<>64
 or h->>'x-direction' is distinct from 'inbound' then return '{"saved":false,"status":"unavailable"}'; end if;
 select * into g from emvi_control.phone_gate where singleton and digest=sha256(convert_to(h->>'x-intake','UTF8'));
 if not found or g.line is distinct from h->>'x-line' then return '{"saved":false,"status":"unavailable"}'; end if;
 if d->'authorized' is distinct from 'true'::jsonb or d->'confirmed' is distinct from 'true'::jsonb then result:='not_confirmed';
 else
  foreach key in array array['salon','city','role','schedule','pay','note'] loop
   if jsonb_typeof(d->key) is distinct from 'string' or
      (key in ('salon','city','role') and length(trim(d->>key))<2) or
      (key='schedule' and d->>key not in ('full','part','both','flex')) or
      length(d->>key)>(case when key='note' then 260 else 80 end) or
      d->>key ~* '([<>@[:cntrl:]]|https?:|www\.|([0-9][ .()+-]*){10})' then
     result:='check_'||key;exit;
   end if;
  end loop;
  if result is null then result:=emvi_control.receive_job(d);end if;
 end if;
 delete from emvi_control.intake_checks where checked<now()-interval '1 day';
 insert into emvi_control.intake_checks(call_ref,outcome) values(sha256(convert_to(h->>'x-call','UTF8')),result)
 on conflict(call_ref) do update set checked=excluded.checked,outcome=excluded.outcome;
 return jsonb_build_object('status',result,'saved',result='saved_private');
end$$;
create function public.sunshine_save_job_v2(salon text,city text,role text,schedule text,authorized boolean,confirmed boolean,pay text default '',note text default '')
returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.job_v2(jsonb_build_object('salon',trim($1),'city',trim($2),'role',trim($3),'schedule',lower(trim($4)),
 'authorized',$5,'confirmed',$6,'pay',trim(coalesce($7,'')),'note',trim(coalesce($8,''))))
$$;
revoke all on function emvi_control.job_v2(jsonb),public.sunshine_save_job_v2(text,text,text,text,boolean,boolean,text,text) from public,anon,authenticated,service_role;
grant execute on function emvi_control.job_v2(jsonb),public.sunshine_save_job_v2(text,text,text,text,boolean,boolean,text,text) to anon;
