import { createClient } from 'npm:@supabase/supabase-js@2';
import { fields, freshness, type SearchJob } from './search.ts';
import { handler } from './http.ts';
import { actualCostMicro, cancel, LIMITS, maxRequestCostMicro, reserve, settle, utf8Bytes } from '../sunshine-api/budget.ts';
import { ask, MODEL } from '../sunshine-api/provider.ts';
import { createUsageLogStore } from '../sunshine-api/store.ts';

// Keep the same ledger and founder-approved limits as the existing website model.
async function budgetedModel(policy: string, context: string): Promise<string|null> {
  if (Deno.env.get('SUNSHINE_CHAT_AI_ENABLED') !== 'true') return null;
  const url = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return null;
  const store = createUsageLogStore(createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false}}));
  const reservation = await reserve(store, maxRequestCostMicro(utf8Bytes(policy) + utf8Bytes(context)), LIMITS, MODEL, new Date());
  if (!reservation.ok) return null;
  const answer = await ask(policy, context);
  const actual = actualCostMicro(answer.usage);
  if (actual !== null && answer.usage) await settle(store, reservation.id, reservation.entry, actual, Math.ceil(answer.usage.input_tokens), Math.ceil(answer.usage.output_tokens));
  else if (answer.neverRan) await cancel(store, reservation.id, reservation.entry);
  return answer.finished ? answer.text : null;
}
// Public viewing privileges only: use an anonymous client, never the budget service-role client.
async function readJobs(city: string): Promise<SearchJob[]> {
  const url = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_ANON_KEY');
  if (!url || !key || !/^[\p{L}][\p{L} .'-]{1,45}$/u.test(city)) throw Error('jobs_unavailable');
  const { data, error } = await createClient(url, key, {auth:{persistSession:false,autoRefreshToken:false}})
    .from('jobs').select(fields).eq('status','active').is('seed_tag',null)
    .or(freshness(Date.now())).ilike('location','%' + city + '%').order('created_at',{ascending:false}).limit(100);
  if (error || !data) throw Error('jobs_unavailable');
  return data as SearchJob[];
}
Deno.serve(handler({enabled: () => Deno.env.get('SUNSHINE5_CORE_ENABLED') === 'true', model: budgetedModel, readJobs}));
