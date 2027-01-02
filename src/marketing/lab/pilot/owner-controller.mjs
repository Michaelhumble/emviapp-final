import {readMySummary,requirePrelaunch} from './owner-summary.mjs';
// A dashboard can never retain the prior tenant's result on auth or visibility
// changes, expiry, unmount or failed refresh. Zero automatic provider calls.
export function ownerController(db,publish,{visible=()=>true,schedule=(fn,ms)=>setTimeout(fn,ms),cancel=clearTimeout}={}){
 requirePrelaunch(db);if(typeof publish!=='function')throw Error('Unavailable');
 let generation=0,request=null,expiry=null,closed=false;
 function clear(status='locked') {generation++;request?.abort();request=null;if(expiry!==null){cancel(expiry);expiry=null}if(!closed)publish(Object.freeze({status,summary:null}));}
 const sub=db.auth.onAuthStateChange(()=>{clear()});
 if(!sub?.data?.subscription?.unsubscribe)throw Error('Unavailable');
 async function refresh(){
  if(closed||!visible())return false;
  clear('checking');const current=generation;const ctl=new AbortController();request=ctl;
  const live=()=>!closed&&visible()&&generation===current&&!ctl.signal.aborted;
  try{const summary=await readMySummary(db,{signal:ctl.signal,isCurrent:live});if(!live())return false;
   request=null;publish(Object.freeze({status:'ready',summary}));expiry=schedule(()=>{if(generation===current)clear('expired')},60000);return true;
  }catch{if(generation===current&&!closed)clear('unavailable');return false;}
 }
 return {refresh,clear,async signOut(){clear();try{await db.auth.signOut({scope:'local'})}catch{}},visibilityChanged(){clear()},destroy(){clear();closed=true;sub.data.subscription.unsubscribe()}};
}
