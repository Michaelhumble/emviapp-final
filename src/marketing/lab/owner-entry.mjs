import {activateOwnerEntry} from './pilot/owner-entry-policy.mjs'
// Only the existing preview-only owner.html can reach this entry. The system
// build gate emits a single deployment's exact origin; never use URL input.
const permittedOrigin=typeof __EMVI_OWNER_PILOT_ORIGIN__==='string'?__EMVI_OWNER_PILOT_ORIGIN__:'';
const root=document.getElementById('root');
void activateOwnerEntry({location,permittedOrigin,root,
 loadInvitation:()=>import('./Owner.jsx'),
 loadPilot:async()=>{
  const [{createClient},{browserKey},{mountPilotOwner}]=await Promise.all([
   import('@supabase/supabase-js'),import('./prelaunch-key.mjs'),import('./pilot/owner-workspace.mjs'),import('./pilot/owner-workspace.css')
  ]);
  // Same established Prelaunch public browser key; no copy of Founder session,
  // no privileged key and no session persistence. Server RLS is authoritative.
  const db=createClient('https://zuzjpgmmszztlcstulgd.supabase.co',browserKey,{
   auth:{persistSession:false,detectSessionInUrl:false,storageKey:'emvi-prelaunch-pilot-owner'}
  });
  const destroy=mountPilotOwner(root,db,{permittedOrigin});
  window.addEventListener('pagehide',destroy,{once:true});
 }
}).catch(()=>{root.textContent='Private owner page unavailable. Reopen your original invitation.';});
