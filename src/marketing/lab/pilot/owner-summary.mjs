const TARGET='https://zuzjpgmmszztlcstulgd.supabase.co';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const invalid=()=>new Error('Pilot owner access unavailable.');
const count=v=>Number.isSafeInteger(v)&&v>=0;
const flags=['providerCallsEnabled','paymentsEnabled','bookingConfirmationEnabled','publicationEnabled'];
export function requirePrelaunch(db){
 try {const u=new URL(db.supabaseUrl);if(u.origin!==TARGET||u.pathname!=='/'||u.username||u.password||u.search||u.hash||typeof db.rpc!=='function')throw invalid()}
 catch{throw invalid()}
}
export function parseOwnerSummary(d){
 if(!d||typeof d!=='object'||Array.isArray(d)||d.mode!=='private-staging'||d.readOnly!==true||!flags.every(k=>d[k]===false)||typeof d.tenantId!=='string'||!uuid.test(d.tenantId)||typeof d.displayName!=='string'||!d.displayName.trim()||d.displayName.length>120||!['unselected','essentials','studio','concierge'].includes(d.plan)||!['disabled','review_only','paused'].includes(d.gate)||!['not_connected','simulated_active','simulated_past_due','simulated_cancelled'].includes(d.subscription)||!['siteRevisionCount','draftRequestCount','simulatedUsageCents'].every(k=>count(d[k])))throw invalid();
 // Do not return tenant UUID, user identity, arbitrary fields, or credentials to display state.
 return Object.freeze({displayName:d.displayName,plan:d.plan,gate:d.gate,subscription:d.subscription,siteRevisionCount:d.siteRevisionCount,draftRequestCount:d.draftRequestCount,simulatedUsageCents:d.simulatedUsageCents,readOnly:true});
}
async function verifiedUser(db){const {data,error}=await db.auth.getUser();const u=data?.user;if(error||typeof u?.id!=='string'||!uuid.test(u.id)||u.is_anonymous!==false||!(u.email_confirmed_at||u.phone_confirmed_at))throw invalid();const a=await db.auth.mfa.getAuthenticatorAssuranceLevel();if(a.error||a.data?.currentLevel!=='aal2')throw invalid();return u.id;}
export async function readMySummary(db,{signal,isCurrent,timeoutMs=15000}={}){
 requirePrelaunch(db);if(typeof isCurrent!=='function'||!Number.isSafeInteger(timeoutMs)||timeoutMs<=0||timeoutMs>15000)throw invalid();
 const bounded=signal?AbortSignal.any([signal,AbortSignal.timeout(timeoutMs)]):AbortSignal.timeout(timeoutMs);
 let onAbort;
 function ensure(){bounded.throwIfAborted();if(isCurrent()!==true)throw invalid()}
 try{
  ensure();const read=async()=>{const before=await verifiedUser(db);ensure();
   const req=db.rpc('sunshine_stage_my_summary',{});if(typeof req?.abortSignal!=='function')throw invalid();
   const {data,error}=await req.abortSignal(bounded);ensure();if(error)throw invalid();
   const result=parseOwnerSummary(data);if(await verifiedUser(db)!==before)throw invalid();ensure();return result;};
  return await Promise.race([read(),new Promise((_,reject)=>{onAbort=()=>reject(invalid());bounded.addEventListener('abort',onAbort,{once:true});if(bounded.aborted)onAbort();})]);
 }catch{throw invalid()}finally{if(onAbort)bounded.removeEventListener('abort',onAbort)}
}
// Sign in with a distinct, pre-enrolled owner account using the already supported
// Prelaunch password + TOTP flow. Never call this with the founder's auth client.
export async function signInOwner(db,identifier,password,code){
 requirePrelaunch(db);const raw=String(identifier??'').trim(),phone=raw.replace(/[() .-]/g,'');
 const login=raw.includes('@')?{email:raw}:/^(\+?1)?[2-9]\d{2}[2-9]\d{6}$/.test(phone)?{phone:'+1'+phone.slice(-10)}:null;
 if(!login||typeof password!=='string'||!password||typeof code!=='string'||!/^\d{6}$/.test(code))throw invalid();
 try{
  const s=await db.auth.signInWithPassword({...login,password});if(s.error||!s.data?.user?.id)throw invalid();
  const f=await db.auth.mfa.listFactors();const factor=f.data?.totp?.find(x=>x.status==='verified');if(f.error||!factor)throw invalid();
  const c=await db.auth.mfa.challenge({factorId:factor.id});if(c.error||!c.data?.id)throw invalid();
  const v=await db.auth.mfa.verify({factorId:factor.id,challengeId:c.data.id,code});if(v.error||!v.data?.access_token)throw invalid();
  if(await verifiedUser(db)!==s.data.user.id)throw invalid();
 }catch{try{await db.auth.signOut({scope:'local'})}catch{};throw invalid()}
}
