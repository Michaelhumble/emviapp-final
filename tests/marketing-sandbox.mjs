// Emit one rollback-only PostgreSQL test for a non-production Supabase project.
// Real auth.uid() and database roles, isolated substitutes for users and has_role.
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const ns='emvi_test_'+randomBytes(6).toString('hex')
const owner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const other='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
function isolated(file){
  const src=readFileSync(new URL(file,import.meta.url),'utf8')
  assert.equal(src.match(/^begin;$/gm)?.length,1)
  assert.equal(src.match(/^(commit|rollback);$/gm)?.length,1)
  return src.replace(/^(begin|commit|rollback);$/gm,'')
    .replaceAll('auth.users',ns+'.users').replaceAll('public.',ns+'.')
    .replaceAll('emvi_control',ns+'_private')
}
console.log(`begin;
set local statement_timeout='10s';
set local lock_timeout='1s';
set local plpgsql.check_asserts=on;
create schema ${ns};
grant usage on schema ${ns} to authenticated,anon;
create table ${ns}.users(id uuid primary key);
insert into ${ns}.users values ('${owner}'),('${other}');
create type ${ns}.app_role as enum ('admin');
create function ${ns}.has_role(uuid,${ns}.app_role) returns boolean
language sql immutable as $$select $1='${owner}'::uuid and $2='admin'$$;
grant execute on function ${ns}.has_role(uuid,${ns}.app_role) to anon,authenticated;
${isolated('../supabase/migrations/20261230223000_marketing_originals.sql')}
${isolated('../supabase/migrations/20261230233000_marketing_control.sql')}
${isolated('marketing-control.sql')}
set local role authenticated;
do $$
declare s jsonb; doc jsonb:='{"format":"emvi-originals-1","drafts":[]}';
begin
  s:=${ns}.marketing_control('status');
  begin
    insert into ${ns}.marketing_originals(owner_id,snapshot) values(auth.uid(),doc);
    raise exception 'Backup allowed before opt in';
  exception when insufficient_privilege then null; end;
  s:=${ns}.marketing_control('enable',(s->>'epoch')::uuid,'backup');
  insert into ${ns}.marketing_originals(owner_id,snapshot) values(auth.uid(),doc);
  assert (select count(*)=1 from ${ns}.marketing_originals);
  perform set_config('request.jwt.claim.sub','${other}',true);
  assert (select count(*)=0 from ${ns}.marketing_originals);
  begin
    perform ${ns}.marketing_control('status');
    raise exception 'Ordinary account got control';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub','${owner}',true);
  perform ${ns}.marketing_control('pause');
  assert (select count(*)=0 from ${ns}.marketing_originals);
  assert not has_schema_privilege(current_user,'${ns}_private','usage');
end $$;
reset role;
set local role anon;
do $$begin
  assert not has_schema_privilege(current_user,'${ns}_private','usage');
  assert not has_table_privilege(current_user,'${ns}.marketing_originals','select');
  assert not has_function_privilege(current_user,'${ns}.marketing_control(text,uuid,text,text,text,uuid)','execute');
  assert has_function_privilege(current_user,'${ns}.marketing_worker(text,uuid,uuid)','execute');
  begin
    perform ${ns}.marketing_worker('claim',gen_random_uuid());
    raise exception 'Wrong worker key accepted';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select to_regnamespace('${ns}') is null and to_regnamespace('${ns}_private') is null as sandbox_removed;`)
