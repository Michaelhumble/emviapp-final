-- Disposable staging only. Requires one test administrator. All changes roll back.
begin;
do $$
declare
  admin_id uuid;
  key_id uuid := gen_random_uuid();
  s jsonb;
  old_epoch uuid;
  a uuid;
  run_id uuid;
  fingerprint text := repeat('a',64);
begin
  select id into strict admin_id from auth.users where public.has_role(id,'admin') limit 1;
  perform set_config('request.jwt.claim.sub',admin_id::text,true);
  update emvi_control.policy set founder=null,paused=true,worker_key=key_id,run_day=null,permissions='{}';
  begin
    perform public.marketing_control('status');
    raise exception 'Non-founder accepted';
  exception when insufficient_privilege then null; end;
  update emvi_control.policy set founder=admin_id;
  s:=public.marketing_control('status');
  assert (s->>'paused')::boolean;
  assert not (public.marketing_worker('claim',key_id)->>'ok')::boolean;
  s:=public.marketing_control('enable',(s->>'epoch')::uuid,'review');
  s:=public.marketing_control('enable',(s->>'epoch')::uuid,'export');
  s:=public.marketing_control('enable',(s->>'epoch')::uuid,'render');
  s:=public.marketing_control('enable',(s->>'epoch')::uuid,'daily');
  s:=public.marketing_control('resume',(s->>'epoch')::uuid);
  old_epoch:=(s->>'epoch')::uuid;
  a:=(public.marketing_control('approve',old_epoch,null,'o01',fingerprint)->>'receipt')::uuid;
  assert a is not null;
  assert (public.marketing_control('export',old_epoch,null,'o01',fingerprint,a)->>'ok')::boolean;
  assert not (public.marketing_control('export',old_epoch,null,'o01',repeat('b',64),a)->>'ok')::boolean;
  perform public.marketing_control('revoke',null,null,'o01');
  assert not (public.marketing_control('export',old_epoch,null,'o01',fingerprint,a)->>'ok')::boolean;
  run_id:=(public.marketing_worker('claim',key_id)->>'lease')::uuid;
  assert run_id is not null;
  assert not (public.marketing_worker('claim',key_id)->>'ok')::boolean;
  assert (public.marketing_worker('checkpoint',key_id,run_id)->>'ok')::boolean;
  s:=public.marketing_control('pause');
  assert not (public.marketing_control('resume',old_epoch)->>'ok')::boolean;
  assert not (public.marketing_worker('finish',key_id,run_id)->>'ok')::boolean;
  perform public.marketing_control('resume',(s->>'epoch')::uuid);
  assert not (public.marketing_worker('checkpoint',key_id,run_id)->>'ok')::boolean;
end $$;
rollback;
