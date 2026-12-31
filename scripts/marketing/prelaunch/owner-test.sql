-- Run only in an enabled Prelaunch project. Synthetic records roll back.
begin;
do $$
declare actor uuid; e uuid; lid uuid:=gen_random_uuid(); d date:=(now() at time zone 'America/Los_Angeles')::date;
 key1 text:=repeat('a',64); good jsonb:='{"city":"San José, CA","schedule":"full","pay":"$25/hr","note":"Thợ nail","consent":true}';
begin
 select founder,epoch into strict actor,e from emvi_control.policy where singleton and not paused;
 if has_table_privilege('anon','emvi_control.owner_invites','select') or has_table_privilege('authenticated','emvi_control.owner_invites','update')
 or has_function_privilege('anon','public.emvi_invites(uuid,uuid,text,boolean)','execute') then raise exception 'Access test failed'; end if;
 begin perform public.emvi_invites(e,null,'list',false);raise exception 'Access test failed';exception when insufficient_privilege then null;end;
 insert into emvi_control.discovery_runs(owner_id,day) values(actor,d) on conflict do nothing;
 insert into emvi_control.discovery_leads(id,owner_id,day,business,city,role_name,source_url,decision)
 values(lid,actor,d,'Test only','San Jose, CA','Nail technician','https://example.org/','saved');
 insert into emvi_control.owner_invites(lead,issuer,epoch,fingerprint,valid_until,stage) values(lid,actor,e,sha256(convert_to(key1,'UTF8')),now()-interval '1 hour','waiting');
 if public.emvi_owner_reply(key1,'read','{}') is not null then raise exception 'expiry';end if;
 update emvi_control.owner_invites set valid_until=now()+interval '1 hour',epoch=gen_random_uuid() where lead=lid;
 if public.emvi_owner_reply(key1,'read','{}') is not null then raise exception 'epoch';end if;
 update emvi_control.owner_invites set epoch=e where lead=lid;
 if public.emvi_owner_reply(key1,'read','{}')->>'business' is distinct from 'Test only' then raise exception 'read';end if;
 if public.emvi_owner_reply(key1,'confirm',good-'consent') is not null or public.emvi_owner_reply(key1,'confirm',good||'{"pay":"www.test.example"}') is not null then raise exception 'validation';end if;
 if public.emvi_owner_reply(key1,'confirm',good)->>'stage' is distinct from 'active' then raise exception 'confirmation';end if;
 if public.emvi_owner_reply(key1,'confirm',good) is not null or public.emvi_owner_reply(key1,'decline','{}') is not null then raise exception 'reuse';end if;
 update emvi_control.discovery_leads set decision='dismissed' where id=lid;
 if not exists(select from emvi_control.owner_invites where lead=lid and stage='closed' and listing->>'price'='0') then raise exception 'dismiss';end if;
 update emvi_control.discovery_leads set decision='saved' where id=lid;
 update emvi_control.owner_invites set stage='waiting',fingerprint=sha256(convert_to(key1,'UTF8')) where lead=lid;
 if public.emvi_owner_reply(key1,'decline','{}')->>'stage' is distinct from 'declined' then raise exception 'decline';end if;
end$$;
rollback;
