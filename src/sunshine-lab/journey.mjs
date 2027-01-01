/** Synthetic product rehearsal only. No server, phone data, provider, customer database or transport. */
import {runBrain,parseInput} from '../../supabase/functions/sunshine5-core/brain.ts';
import {callbackPreference} from './callback-preference.mjs';
export const VERSION=1;
export const CONSENT='one-requested-ai-callback-rehearsal-v1';
export const FIXTURES=Object.freeze({
  hire:Object.freeze({label:['Hiring staff','Tuyển thợ'],start:['I need two nail technicians full-time in San Jose','Chị cần hai thợ nail full-time ở San Jose'],follow:['One more pedicure specialist','Thêm một thợ làm chân'],review:['Write a job post','Cho chị xem bản nháp'],correction:['Change full-time to part-time','Đổi full-time thành part-time']}),
  sell:Object.freeze({label:['Selling a salon','Sang tiệm'],start:['I want to sell my nail salon in San Jose','Chị muốn sang tiệm nail ở San Jose'],follow:['$85,000','85,000 USD'],review:['Show me the listing','Cho chị xem bản nháp']}),
  find:Object.freeze({label:['Finding work','Tìm việc'],start:['I want to find a nail job in San Jose','Chị muốn tìm việc nail ở San Jose'],follow:['I specialize in gel and want weekends','Chị chuyên làm gel, muốn làm cuối tuần'],review:['Find me a job','Tìm việc giúp chị']})
});
const extras=Object.freeze({link:['Can you text me a link?','Gửi chị đường link nha'],pay:['I want to pay now','Chị muốn thanh toán'],callback:['Can you call me back tomorrow?','Em gọi lại cho chị được không?']});
const actions=['start','follow','correction','review','link','pay','callback'];
const langs=['en','vi'];
const channels=['chat','voice'];
const maxEvents=30;
const maxAge=24*60*60*1000;
const exact=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const fail=()=>{throw Error('invalid_rehearsal_action')};
const cp=x=>structuredClone(x);
const textFor=(fixture,action,language)=>(FIXTURES[fixture]?.[action]??extras[action])?.[language==='vi'?1:0];
export function createJourney(fixture='hire',language='en',now=Date.now()){
  if(!Object.hasOwn(FIXTURES,fixture)||!langs.includes(language)||!Number.isFinite(now))fail();
  return {version:VERSION,fixture,language,created:now,events:[]};
}
// Rebuild from allowlisted actions and simulated time. No free-form text or customer ID enters storage.
// Identity verification is a fixture-only assertion; it has no real authentication significance.
export function reduce(journey,now=Date.now()){
  if(!exact(journey,['version','fixture','language','created','events'])||journey.version!==VERSION||
    !Object.hasOwn(FIXTURES,journey.fixture)||!langs.includes(journey.language)||!Number.isFinite(journey.created)||
    journey.created>now||now-journey.created>maxAge||!Array.isArray(journey.events)||journey.events.length>maxEvents)fail();
  let state={channel:'chat',verified:false,founderStopped:false,callback:null,wrongRecipient:false,turns:[],stage:'new',draftApproved:false,language:journey.language};
  let last=journey.created;
  for(const event of journey.events){
    if(!exact(event,['type','at','value'])||!Number.isFinite(event.at)||event.at<last||event.at>now)fail();
    last=event.at;
    const value=event.value;
    switch(event.type){
      case 'say': {
        if(!exact(value,['action','language','channel'])||!actions.includes(value.action)||!langs.includes(value.language)||
          !channels.includes(value.channel)||value.channel!==state.channel||state.founderStopped||
          (value.channel==='voice'&&(!state.verified||state.wrongRecipient||state.callback?.status!=='in_progress'))||
          !textFor(journey.fixture,value.action,value.language))fail();
        if(value.action==='start'&&state.stage!=='new'||value.action!=='start'&&state.stage==='new')fail();
        if(['follow','correction'].includes(value.action)&&state.turns.some(t=>t.action===value.action))fail();
        state.language=value.language;
        state.stage='conversation';
        if(['start','follow','correction'].includes(value.action))state.draftApproved=false;
        state.turns.push({...value});break;
      }
      case 'verify':
        if(value!==true||state.channel!=='chat'||state.founderStopped||state.wrongRecipient||state.stage==='new')fail();
        state.verified=true;break;
      case 'request':case 'reschedule': {
        if(state.founderStopped||state.channel!=='chat'||!state.verified||state.wrongRecipient||
          !exact(value,['choice','local','zone','consent'])||value.consent!==CONSENT||
          typeof value.local!=='string'||typeof value.zone!=='string'||
          (event.type==='request'&&state.callback!==null)||
          (event.type==='reschedule'&&state.callback?.status!=='requested'))fail();
        if(value.choice==='soon'&&(value.local!==''||value.zone!==''))fail();
        const pref=callbackPreference(value.choice,value.local,value.zone,event.at);
        if(!pref)fail();
        state.callback={status:'requested',...pref,consentedAt:event.at,consent:CONSENT,
          expiresAt:pref.preferred_at?Date.parse(pref.preferred_at)+15*60*1000:event.at+24*60*60*1000};
        break;
      }
      case 'withdraw':
        if(value!==true||!['requested','in_progress'].includes(state.callback?.status))fail();
        state.callback={...state.callback,status:'withdrawn'};state.channel='chat';break;
      case 'voice': {
        // A scheduled call is not initiated early; the rehearsal uses an explicit fixture-time action only.
        const scheduled=state.callback?.preferred_at;
        const simulateDue=value==='simulate-scheduled-time'&&!!scheduled;
        if((value!==true&&!simulateDue)||state.founderStopped||state.channel!=='chat'||!state.verified||state.wrongRecipient||
          state.callback?.status!=='requested'||event.at>=state.callback.expiresAt||
          (!simulateDue&&scheduled&&event.at<Date.parse(scheduled)))fail();
        state.callback={...state.callback,status:'in_progress'};state.channel='voice';break;
      }
      case 'wrong-recipient':
        if(value!==true||state.callback?.status!=='requested'||state.founderStopped)fail();
        state.wrongRecipient=true;state.verified=false;state.callback={...state.callback,status:'blocked'};state.channel='chat';break;
      case 'return-chat':
        if(value!==true||state.channel!=='voice'||state.callback?.status!=='in_progress')fail();
        state.channel='chat';state.callback={...state.callback,status:'completed'};break;
      case 'approve-draft':
        if(value!==true||state.founderStopped||state.channel!=='chat'||!state.verified||state.wrongRecipient||
          journey.fixture==='find'||!state.turns.some(t=>t.action==='review')||state.draftApproved)fail();
        if(state.turns.findLastIndex(t=>t.action==='review')<state.turns.findLastIndex(t=>['start','follow','correction'].includes(t.action)))fail();
        state.draftApproved=true;break;
      case 'stop':
        if(value!==true||state.founderStopped)fail();
        state.founderStopped=true;if(['requested','in_progress'].includes(state.callback?.status))state.callback={...state.callback,status:'blocked'};
        state.channel='chat';break;
      case 'resume':
        if(value!==true||!state.founderStopped)fail();
        state.founderStopped=false;break;
      default:fail();
    }
  }
  state.expired=!!(state.callback?.status==='requested'&&now>=state.callback.expiresAt);
  return state;
}
export function apply(journey,type,value=true,now=Date.now()){
  const next=cp(journey);next.events.push({type,at:now,value});
  reduce(next,now);return next;
}
export function readSnapshot(raw,now=Date.now()){
  try{if(typeof raw!=='string'||raw.length>12000)return null;const j=JSON.parse(raw);reduce(j,now);return j}catch{return null}
}
// Context is reconstructed from the same allowlisted synthetic user turns on BOTH channels.
// Preserve task details, not just the last six total messages. Callback/link/checkout turns never
// become a salon's city or roles. No identity information is supplied to the model.
export async function transcript(journey,now=Date.now()){
  const state=reduce(journey,now), history=[], result=[];
  for(const turn of state.turns){
    const text=textFor(journey.fixture,turn.action,turn.language);
    const answer=await runBrain(parseInput({message:text,language:turn.language,channel:turn.channel,history:history.slice(-6)}));
    if(answer.saved!==false||answer.published!==false)fail();
    result.push({text,channel:turn.channel,...answer,action:turn.action});
    if(['start','follow','correction'].includes(turn.action))history.push({role:'user',text});
  }
  return result;
}
export const storageKey='emviapp.sunshine5.fictional-journey.v1';
