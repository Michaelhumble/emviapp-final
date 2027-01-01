-- Rollback acceptance test for the installed candidate in isolated Prelaunch.
begin;
do $$
declare
 actor uuid; e uuid; lid uuid:=gen_random_uuid(); d date:=(now() at time zone 'America/Los_Angeles')::date;
 key1 text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
begin
 select founder,epoch into strict actor,e from emvi_control.policy where singleton and not paused;
 assert not has_table_privilege('anon','emvi_control.sales_pilot_requests','select');
 assert not has_table_privilege('authenticated','emvi_control.sales_pilot_requests','update');
 assert not has_function_privilege('anon','public.emvi_sales_pilot(uuid,uuid,text,boolean)','execute');
 begin perform public.emvi_sales_pilot(e,null,'list',false);raise exception 'Founder access bypassed';exception when insufficient_privilege then null;end;
 insert into emvi_control.discovery_runs(owner_id,day) values(actor,d) on conflict do nothing;
 insert into emvi_control.discovery_leads(id,owner_id,day,business,city,role_name,source_url,decision)
 values(lid,actor,d,'Fictional sales pilot','San Jose, CA','Nail technician','https://example.org/','saved');
 insert into emvi_control.owner_invites(lead,issuer,epoch,fingerprint,valid_until,stage)
 values(lid,actor,e,sha256(convert_to(key1,'UTF8')),now()+interval '1 hour','waiting');
 assert public.emvi_sales_owner('bad','read','en','sales-ai-pilot-v1',false,'soon',null,null) is null;
 assert public.emvi_sales_owner(key1,'read','en','sales-ai-pilot-v1',false,'soon',null,null)->>'state'='available';
 assert public.emvi_sales_owner(key1,'request','en','sales-ai-pilot-v1',false,'soon',null,null) is null;
 assert public.emvi_sales_owner(key1,'request','en','wrong-version',true,'soon',null,null) is null;
 assert public.emvi_callback_reply(key1,'request','vi')->>'callback'='requested';
 assert public.emvi_sales_owner(key1,'request','vi','sales-ai-pilot-v1',true,'soon',null,null) is null;
 assert public.emvi_callback_reply(key1,'cancel','vi')->>'callback'='cancelled';
 assert public.emvi_sales_owner(key1,'request','vi','sales-ai-pilot-v1',true,'soon',null,null)->>'state'='requested';
 assert public.emvi_sales_owner(key1,'request','en','sales-ai-pilot-v1',true,'soon',null,null)->>'state'='requested';
 assert (select count(*)=1 and min(language)='vi' from emvi_control.sales_pilot_requests where lead=lid);
 assert public.emvi_sales_owner(key1,'reschedule','vi','sales-ai-pilot-v1',true,'schedule',now()-interval '1 minute','America/Los_Angeles') is null;
 assert public.emvi_sales_owner(key1,'reschedule','vi','sales-ai-pilot-v1',true,'schedule',now()+interval '2 hours','America/Los_Angeles') is null;
 assert public.emvi_sales_owner(key1,'reschedule','vi','sales-ai-pilot-v1',false,'schedule',now()+interval '30 minutes','America/Los_Angeles') is null;
 assert public.emvi_sales_owner(key1,'reschedule','vi','sales-ai-pilot-v1',true,'schedule',now()+interval '30 minutes','America/Los_Angeles')->>'preference'='schedule';
 assert (select count(*)=1 and min(time_zone)='America/Los_Angeles' from emvi_control.sales_pilot_requests where lead=lid);
 assert public.emvi_sales_owner(key1,'reschedule','vi','sales-ai-pilot-v1',true,'soon',null,null)->>'preference'='soon';
 assert public.emvi_sales_owner(key1,'withdraw','vi','sales-ai-pilot-v1',false,'soon',null,null)->>'state'='closed';
 assert public.emvi_sales_owner(key1,'request','vi','sales-ai-pilot-v1',true,'soon',null,null) is null;
 update emvi_control.policy set paused=true where singleton;
 assert public.emvi_sales_owner(key1,'read','vi','sales-ai-pilot-v1',false,'soon',null,null) is null;
 update emvi_control.policy set paused=false where singleton;
 update emvi_control.owner_invites set epoch=gen_random_uuid() where lead=lid;
 assert public.emvi_sales_owner(key1,'read','vi','sales-ai-pilot-v1',false,'soon',null,null) is null;
 update emvi_control.owner_invites set epoch=e,valid_until=now()-interval '1 minute' where lead=lid;
 assert public.emvi_sales_owner(key1,'read','vi','sales-ai-pilot-v1',false,'soon',null,null) is null;
end$$;
rollback;
