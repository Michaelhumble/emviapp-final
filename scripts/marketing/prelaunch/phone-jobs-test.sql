begin;
do $$
declare secret text:=repeat('b',64); v text; h jsonb; n int;
begin
 if exists(select from emvi_control.phone_gate) then raise exception 'Test requires empty gate';end if;
 if has_table_privilege('anon','emvi_control.phone_jobs','select') or has_function_privilege('anon','public.emvi_phone_inbox(uuid,uuid,text)','execute') then raise exception 'permissions'; end if;
 h:=jsonb_build_object('x-intake',secret,'x-direction','inbound','x-line','+12025550101','x-call','call_synthetic_001');
 perform set_config('request.headers',h::text,true);
 if public.sunshine_save_job('Demo','San Jose, CA','Thợ nail','full','','',true,true)<>'unavailable' then raise exception 'gate';end if;
 insert into emvi_control.phone_gate(epoch,digest,line,expires,remaining)
 select epoch,sha256(convert_to(secret,'UTF8')),'+12025550101',now()+interval '1 minute',1 from emvi_control.policy;
 perform set_config('request.headers',(h-'x-intake')::text,true);
 if public.sunshine_save_job('Demo','San Jose, CA','Thợ nail','full','','',true,true)<>'unavailable' then raise exception 'auth';end if;
 perform set_config('request.headers',h::text,true);
 if public.sunshine_save_job('Demo','San Jose, CA','Thợ nail','full','','',true,false)<>'not_confirmed' then raise exception 'consent';end if;
 if public.sunshine_save_job('Demo','San Jose, CA','Thợ nail','full','','2025550101',true,true)<>'check_fields' then raise exception 'phone';end if;
 for n in 1..2 loop
  v:=public.sunshine_save_job('Demo','San Jose, CA','Thợ nail','part','$25/hr','Biết làm bột',true,true);
  if v is distinct from 'saved_private' then raise exception 'save %',v;end if;
 end loop;
 if public.sunshine_save_job('Demo','San Jose, CA','Thợ nail','full','','',true,true)<>'already_received' then raise exception 'overwrite';end if;
 if (select count(*) from emvi_control.phone_jobs where receipt='call_synthetic_001' and draft->>'schedule'='part')<>1 then raise exception 'receipt';end if;
 perform set_config('request.headers',(h||'{"x-call":"call_synthetic_002"}')::text,true);
 if public.sunshine_save_job('Demo','San Jose, CA','Thợ nail','full','','',true,true)<>'unavailable' then raise exception 'cap';end if;
end$$;
select 'passed' as checks;
rollback;
