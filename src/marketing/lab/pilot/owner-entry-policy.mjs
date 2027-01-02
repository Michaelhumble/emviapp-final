// A normal invitation fragment always takes precedence. The only opt-in is
// the exact dedicated query and no fragment; no token or owner ID is accepted.
export function selectOwnerEntry(location,permittedOrigin){
 if(location.hash||location.search!=='?workspace=pilot')return 'invitation';
 if(typeof permittedOrigin!=='string'||!/^https:\/\/emviapp-final-[a-z0-9]+-michael-nguyens-projects-991db491\.vercel\.app$/.test(permittedOrigin)||location.origin!==permittedOrigin)return 'locked';
 return 'pilot';
}
export async function activateOwnerEntry({location,permittedOrigin,root,loadInvitation,loadPilot}){
 const entry=selectOwnerEntry(location,permittedOrigin);
 if(entry==='invitation'){await loadInvitation();return entry;}
 if(entry==='locked'){root.textContent='Private pilot unavailable. Use your original invitation or contact EmviApp.';return entry;}
 try{await loadPilot();return entry;}catch{root.textContent='Private pilot unavailable. Contact EmviApp.';return 'locked';}
}
