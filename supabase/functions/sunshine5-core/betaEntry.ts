// Private rehearsal only; no customer record or listing write tools. Guidance by default.
import { handler } from './http.ts';
import { betaModelFor } from './betaModel.ts';
const env=(name:string)=>Deno.env.get(name);
async function reserve():Promise<boolean>{
  const url=env('SUPABASE_URL'),key=env('SUPABASE_SERVICE_ROLE_KEY');
  if(!url||!key)return false;
  // Exact staging-only RPC: service-role secret never reaches browser, user or provider.
  const response=await fetch(url+'/rest/v1/rpc/sunshine5_beta_reserve_attempt',{method:'POST',redirect:'error',signal:AbortSignal.timeout(1500),headers:{Authorization:'Bearer '+key,apikey:key,'Content-Type':'application/json'},body:'{}'});
  return response.ok && await response.json()===true;
}
Deno.serve(handler({enabled:()=>true,modelFor:betaModelFor({
  enabled:env('SUNSHINE5_BETA_MODEL_ENABLED'),apiKey:env('SUNSHINE5_BETA_OPENAI_KEY'),token:env('SUNSHINE5_BETA_MODEL_TOKEN')
},reserve)}));
