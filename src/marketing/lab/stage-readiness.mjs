// Read-only, exact Prelaunch origin. Every request uses the existing founder auth
// client and the existing server-authoritative status gate, not browser identity.
const origin='https://zuzjpgmmszztlcstulgd.supabase.co';
const flags=['providerCallsEnabled','paymentsEnabled','bookingConfirmationEnabled','publicationEnabled'];
const denied=()=>Error('Private staging unavailable or access denied.');
const count=n=>Number.isSafeInteger(n)&&n>=0;
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function parseReadiness(d){
  if(!plain(d)||d.mode!=='private-staging'||d.readOnly!==true||d.schemaVersion!=='0.7.0'||d.founderGate!=='ready'||
    !flags.every(k=>d[k]===false)||!['tenantCount','enabledTenantCount','membershipCount'].every(k=>count(d[k]))||d.enabledTenantCount>d.tenantCount)throw denied();
  return Object.freeze({tenantCount:d.tenantCount,enabledTenantCount:d.enabledTenantCount,membershipCount:d.membershipCount,schemaVersion:d.schemaVersion,mode:d.mode,readOnly:true,founderGate:'ready',providerCallsEnabled:false,paymentsEnabled:false,bookingConfirmationEnabled:false,publicationEnabled:false});
}
function checkTarget(db){
  let u;
  try{if(typeof db?.supabaseUrl!=='string'||typeof db.rpc!=='function')throw denied();u=new URL(db.supabaseUrl)}catch{throw denied()}
  if(u.origin!==origin||u.pathname!=='/'||u.search||u.hash||u.username||u.password)throw denied();
}
function checkGate(g,expected){
  if(g?.ok!==true||g.paused!==false||g.epoch!==expected||!Array.isArray(g.permissions)||!g.permissions.includes('review'))throw denied();
}
export async function checkedStageReadiness(db,expected,signal,readStatus){
  try{
    checkTarget(db);
    if(typeof expected!=='string'||!expected||typeof readStatus!=='function')throw denied();
    const bounded=signal?AbortSignal.any([signal,AbortSignal.timeout(20000)]):AbortSignal.timeout(20000);
    bounded.throwIfAborted();
    checkGate(await readStatus(bounded),expected);
    bounded.throwIfAborted();
    const query=db.rpc('sunshine_stage_readiness',{});
    if(typeof query?.abortSignal!=='function')throw denied();
    const {data,error}=await query.abortSignal(bounded);
    bounded.throwIfAborted();
    if(error)throw denied();
    const result=parseReadiness(data);
    // An epoch change, stop or permission revocation during the read discards
    // the result. The existing Overview also polls the same control gate.
    checkGate(await readStatus(bounded),expected);
    bounded.throwIfAborted();
    return result;
  }catch{throw denied()}
}
