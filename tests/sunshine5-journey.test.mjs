import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createJourney,apply,reduce,readSnapshot,transcript,CONSENT} from '../src/sunshine-lab/journey.mjs';
const at=Date.parse('2027-01-01T18:00:00Z');
const say=(j,action,language='en',channel='chat',time=at)=>apply(j,'say',{action,language,channel},time);
const started=(fixture='hire',lang='en')=>say(createJourney(fixture,lang,at),'start',lang);
const verified=(fixture='hire',lang='en')=>apply(started(fixture,lang),'verify',true,at);
const soon={choice:'soon',local:'',zone:'',consent:CONSENT};
const scheduled={choice:'schedule',local:'2027-01-01T11:00',zone:'America/Los_Angeles',consent:CONSENT};
const request=(j=verified(),p=soon)=>apply(j,'request',p,at);
const voice=j=>apply(j,'voice',true,at);

test('chat → one opted-in callback → simulated voice → chat → private draft approval',async()=>{
  let j=request();j=voice(j);j=say(j,'follow','en','voice');j=apply(j,'return-chat',true,at);j=say(j,'review');j=apply(j,'approve-draft',true,at);
  const state=reduce(j,at), turns=await transcript(j,at);
  assert.equal(state.callback.status,'completed');assert.equal(state.channel,'chat');assert.equal(state.draftApproved,true);
  assert.match(turns.at(-1).draft,/2 nail technicians \(full-time\)/);assert.match(turns.at(-1).draft,/1 pedicure specialist/);assert.match(turns.at(-1).draft,/San Jose/);
  assert.ok(turns.every(t=>!t.saved&&!t.published));
  assert.throws(()=>voice(j));assert.throws(()=>request(j));
});
test('Southern Vietnamese and role correction keep the same need',async()=>{
  let j=request(verified('hire','vi'));j=voice(j);j=say(j,'follow','vi','voice');j=say(j,'correction','vi','voice');j=apply(j,'return-chat',true,at);j=say(j,'review','vi');
  const r=(await transcript(j,at)).at(-1);
  assert.match(r.draft,/2 thợ nail \(part-time\)/);assert.match(r.draft,/1 thợ làm chân/);assert.match(r.draft,/San Jose/);
});
test('separate sale and job seeker flows retain their goal',async()=>{
  let sale=voice(request(verified('sell')));sale=say(sale,'follow','en','voice');sale=apply(sale,'return-chat',true,at);sale=say(sale,'review');
  const s=(await transcript(sale,at)).at(-1);assert.match(s.draft,/85,000/);assert.match(s.draft,/San Jose/);
  let find=voice(request(verified('find')));find=say(find,'follow','en','voice');find=apply(find,'return-chat',true,at);find=say(find,'review');
  const f=(await transcript(find,at)).at(-1);assert.equal(f.intent,'find');assert.match(f.reply,/San Jose/i);
  assert.throws(()=>apply(find,'approve-draft',true,at));
});
test('identity cannot be assumed from chat or a typed value',()=>{
  assert.throws(()=>request(started()));assert.throws(()=>apply(started(),'verify','+14085550100',at));assert.throws(()=>voice(verified()));
  assert.throws(()=>say(verified(),'follow','en','voice'));
});
test('explicit callback opt-in and unique request',()=>{
  assert.throws(()=>request(verified(),{...soon,consent:false}));
  assert.throws(()=>request(request()));
  assert.throws(()=>request(verified(),{...soon,contact:'private input'}));
});
test('scheduled callback is not eligible early; explicitly simulate due time',()=>{
  const j=request(verified(),scheduled);
  assert.throws(()=>voice(j));
  assert.equal(reduce(apply(j,'voice','simulate-scheduled-time',at),at).channel,'voice');
  const time=Date.parse('2027-01-01T19:00:00Z');
  assert.equal(reduce(apply(j,'voice',true,time),time).channel,'voice');
  assert.throws(()=>apply(j,'voice',true,time+15*60*1000));
});
test('reschedule requires renewed consent; withdrawal closes both paths',()=>{
  let j=request();assert.throws(()=>apply(j,'reschedule',{...scheduled,consent:false},at));
  j=apply(j,'reschedule',scheduled,at);j=apply(j,'withdraw',true,at);
  assert.equal(reduce(j,at).callback.status,'withdrawn');assert.throws(()=>apply(j,'voice','simulate-scheduled-time',at));assert.throws(()=>request(j));
});
test('founder stop blocks and invalidates already queued or in-progress rehearsals, resume does not revive',()=>{
  for(let j of [request(),voice(request())]){
    j=apply(j,'stop',true,at);assert.equal(reduce(j,at).callback.status,'blocked');
    assert.throws(()=>say(j,'follow'));j=apply(j,'resume',true,at);assert.throws(()=>voice(j));assert.throws(()=>request(j));
  }
});
test('wrong recipient is blocked; no voice context or draft can be obtained',()=>{
  const j=apply(request(),'wrong-recipient',true,at);assert.equal(reduce(j,at).verified,false);
  assert.throws(()=>voice(j));assert.throws(()=>say(j,'follow','en','voice'));assert.throws(()=>apply(j,'approve-draft',true,at));
});
test('serialized snapshot restores only synthetic allowlisted events, no transcript or contact data',async()=>{
  const j=say(voice(request()),'follow','en','voice');const raw=JSON.stringify(j);
  assert.doesNotMatch(raw,/San Jose|pedicure|phoneNumber/);
  const restored=readSnapshot(raw,at);assert.deepEqual(await transcript(restored,at),await transcript(j,at));
  const bad=JSON.parse(raw);bad.events[0].value.text='private number';assert.equal(readSnapshot(JSON.stringify(bad),at),null);
  assert.equal(readSnapshot(raw,at+25*60*60*1000),null);
});
test('SMS and payment requests are conversation guidance only; repeated taps do not become bookings',async()=>{
  let j=started();j=say(j,'link');j=say(j,'pay');j=say(j,'callback');
  const ts=await transcript(j,at);assert.match(ts[1].reply,/cannot send a text/);assert.match(ts[2].reply,/aren’t available/);assert.match(ts[3].reply,/cannot verify a number or book a call/);
  assert.equal(reduce(j,at).callback,null);assert.ok(ts.every(x=>!x.saved&&!x.published));
});
