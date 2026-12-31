// Print rollback-only SQL for an isolated PostgreSQL test database with Supabase roles.
import {readFileSync} from 'node:fs'
const sql=readFileSync(new URL('./activation.sql',import.meta.url),'utf8')
  .replaceAll('emvi_activation','test_activation_private')
  .replaceAll('public.', 'test_market.').replaceAll('auth.', 'test_market.')
console.log(`begin;
create schema test_market;
create table test_market.users(id uuid,email text,email_confirmed_at timestamptz,deleted_at timestamptz);
create function test_market.uid() returns uuid language sql as $$ select current_setting('test_market.actor')::uuid $$;
create table test_market.job_applications(id uuid default gen_random_uuid(),job_id uuid,status text);
create table test_market.jobs(id uuid default gen_random_uuid(),user_id uuid,title text, location text,
 category text, description text, compensation_type text, compensation_details text,metadata jsonb, contact_info jsonb,
 pricing_tier text,payment_status text,status text,expires_at timestamptz,seed_tag text,created_at timestamptz default now());
${sql}
do $$
declare f uuid:=gen_random_uuid(); o uuid:=gen_random_uuid(); x uuid:=gen_random_uuid();
 draft jsonb:='{"salon":"Test salon","city":"Test city","role":"Nail tech","email":"owner@example.invalid","summary":"Open on weekends","verified":true}';
 p jsonb; j uuid; a text;
begin
 insert into test_market.users values(f,'operator@example.invalid',now(),null),(o,'Owner@example.invalid',null,null),(x,'unrelated@example.invalid',now(),null);
 perform set_config('test_market.actor',f::text,true);
 begin perform test_market.marketplace_activation('issue',draft); raise exception 'failed'; exception when others then if sqlerrm<>'paused' then raise; end if; end;
 update test_activation_private.control set enabled=true,operator_id=f;
 foreach a in array array['revoke','decline','expire','publish'] loop
 perform set_config('test_market.actor',f::text,true);
 p:=jsonb_build_object('id',test_market.marketplace_activation('issue',draft)->>'invitation','summary','Hiring this weekend','consent','public-free-30-v1');
 if a='revoke' then perform test_market.marketplace_activation('revoke',p); end if;
 if a='expire' then update test_activation_private.invites set expires=now()-interval '1 minute' where id=(p->>'id')::uuid; end if;
 perform set_config('test_market.actor',x::text,true);
 assert test_market.marketplace_activation('list','{}')->'items'='[]'::jsonb;
 begin perform test_market.marketplace_activation('publish',p); raise exception 'failed'; exception when others then if sqlerrm<>'unavailable' then raise; end if; end;
 perform set_config('test_market.actor',o::text,true);
 if a='revoke' then
 begin perform test_market.marketplace_activation('publish',p); raise exception 'failed'; exception when others then if sqlerrm<>'verify_email' then raise; end if; end;
 update test_market.users set email_confirmed_at=now() where id=o;
 end if;
 if a='decline' then perform test_market.marketplace_activation('decline',p); end if;
 if a<>'publish' then
 begin perform test_market.marketplace_activation('publish',p); raise exception 'failed'; exception when others then if sqlerrm<>'unavailable' then raise; end if; end;
 else
 begin perform test_market.marketplace_activation('publish',p-'consent'); raise exception 'failed'; exception when others then if sqlerrm<>'invalid' then raise; end if; end;
 assert (select count(*)=0 from test_market.jobs);
 j:=(test_market.marketplace_activation('publish',p)->>'job')::uuid;
 assert (test_market.marketplace_activation('publish',p)->>'job')::uuid=j;
 assert (select count(*)=1 from test_market.jobs);
 assert exists(select from test_market.jobs where id=j and user_id=o and pricing_tier='free' and status='active'
 and expires_at=now()+interval '30 days' and description='Hiring this weekend' and contact_info='{"salon_name":"Test salon"}');
 end if;
 end loop;
 perform set_config('test_market.actor',f::text,true);
 insert into test_market.job_applications(job_id,status) values(j,'submitted'),(j,'hired'),(gen_random_uuid(),'hired');
 assert test_market.marketplace_activation('list','{}')->'report' @> '{"published":1,"open":1,"applications":2,"hired":1}'::jsonb;
 perform set_config('test_market.actor',o::text,true);
 assert test_market.marketplace_activation('list','{}')->'report'='null'::jsonb;
 perform set_config('test_market.actor',f::text,true);
 perform test_market.marketplace_activation('pause','{}');
 assert (select not enabled from test_activation_private.control);
end $$;
rollback;`)
