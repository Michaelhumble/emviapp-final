begin;
do $$
declare r jsonb;
begin
 update emvi_control.phone_gate set digest=sha256(convert_to(repeat('d',64),'UTF8')),line='+12025550101',remaining=1,expires=now()+interval '5 minutes',epoch=(select epoch from emvi_control.policy where singleton) where singleton;
 perform set_config('request.headers',jsonb_build_object('x-intake',repeat('d',64),'x-direction','inbound','x-call','call_v2_synthetic','x-line','+12025550101')::text,true);
 if public.sunshine_save_job_v2('Demo','San Jose, CA','Thợ bột','full',true,false)->>'status' is distinct from 'not_confirmed' then raise exception 'approval';end if;
 if public.sunshine_save_job_v2('Demo','San Jose, CA','Thợ bột','full',false,true)->>'status' is distinct from 'not_confirmed' then raise exception 'authority';end if;
 if public.sunshine_save_job_v2('Demo','San Jose, CA','Thợ bột','full',true,true,'','2025550101')->>'status' is distinct from 'check_note' then raise exception 'contact info';end if;
 for n in 1..2 loop
 r:=public.sunshine_save_job_v2('Demo','San Jose, CA','Thợ bột','part',true,true);
 if r->>'saved' is distinct from 'true' then raise exception 'failed %',r;end if;
 end loop;
 if (select count(*) from emvi_control.phone_jobs where receipt='call_v2_synthetic' and draft->>'schedule'='part' and draft->>'pay'='')<>1 then raise exception 'duplicate';end if;
end$$;
select 'passed' as v2;
rollback;
