import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rehearseSunshine } from '../src/components/chat/sunshine5Rehearsal.ts';
import { handler } from '../supabase/functions/sunshine5-core/http.ts';

const voice = handler({enabled:()=>true});
const run = async (message,language='en',history=[]) => {
  const body={message,language,history,channel:'chat'};
  const a=await rehearseSunshine(body);
  const r=await voice(new Request('https://test.invalid/shared',{method:'POST',body:JSON.stringify({...body,channel:'voice'})}));
  assert.equal(r.status,200);
  assert.deepEqual(a,await r.json());
  assert.equal(a.saved,false);assert.equal(a.published,false);
  return a;
};
const user = text=>({role:'user',text});
const ai = text=>({role:'assistant',text});
const hiring=[user('I need two nail technicians full-time in San Jose'),ai('Would you like to include pay?')];

test('one additional pedicure role on a later turn is kept, not offered as an either/or',async()=>{
  const a=await run('One more pedicure specialist','en',hiring);
  assert.match(a.reply,/2 nail technicians \(full-time\)/);assert.match(a.reply,/1 pedicure specialist/);
  assert.match(a.reply,/San Jose/);
});
test('explicit schedule correction changes only the matched role and persists in draft',async()=>{
  const h=[...hiring,user('One more pedicure specialist'),ai('Got it')];
  const a=await run('Change full-time to part-time','en',h);
  assert.match(a.reply,/2 nail technicians \(part-time\)/);assert.match(a.reply,/1 pedicure specialist/);assert.doesNotMatch(a.reply,/full-time/);
  const b=await run('Show me what it looks like','en',[...h,user('Change full-time to part-time'),ai(a.reply)]);
  assert.match(b.draft,/2 nail technicians \(part-time\)/);assert.match(b.draft,/1 pedicure specialist/);assert.match(b.draft,/City: San Jose/);
});
test('ambiguous schedule change asks which role rather than changing both',async()=>{
  const h=[user('I need two nail technicians full-time and one pedicure specialist full-time in San Jose')];
  const a=await run('Change full-time to part-time','en',h);
  assert.match(a.reply,/Which role/);assert.doesNotMatch(a.reply,/part-time/);
  const b=await run('Write a job post','en',[...h,user('Change full-time to part-time')]);
  assert.match(b.draft,/2 nail technicians \(full-time\)/);assert.match(b.draft,/1 pedicure specialist \(full-time\)/);
});
test('natural Vietnamese schedule correction and contextual review',async()=>{
  const h=[user('Chị cần hai thợ nail full-time và một thợ làm chân ở San Jose')];
  const a=await run('Đổi full-time thành part-time','vi',h);
  assert.match(a.reply,/2 thợ nail \(part-time\)/);assert.match(a.reply,/1 thợ làm chân/);
  const b=await run('Cho chị xem bản nháp','vi',[...h,user('Đổi full-time thành part-time')]);
  assert.match(b.draft,/2 thợ nail \(part-time\)/);assert.match(b.draft,/1 thợ làm chân/);
});
test('explicit yes to draft review creates only a copy, never a save or publication',async()=>{
  const a=await run('Yes please','en',[...hiring,user('$100/day'),ai('Would you like a draft to review?')]);
  assert.match(a.draft,/City: San Jose/);assert.match(a.draft,/Pay: \$100\/day/);assert.match(a.reply,/Nothing has been saved or posted/);
  const b=await run('Dạ được','vi',[user('Chị muốn sang tiệm nail ở San Jose'),ai('Mình muốn em soạn bản nháp để xem lại không?')]);
  assert.match(b.draft,/SANG TIỆM/);assert.match(b.reply,/Chưa lưu hay đăng/);
});
test('request to send a personalized link does not ask for numbers or pretend to send',async()=>{
  const a=await run('Can you text me a link?','en',hiring);
  assert.match(a.reply,/cannot send a text/);assert.match(a.reply,/don’t enter your phone number/);
  const b=await run('Gửi chị đường link nha','vi',[user('Chị cần hai thợ nail')]);
  assert.match(b.reply,/chưa gửi tin nhắn/);assert.match(b.reply,/đừng nhập số điện thoại/);
});
test('optional checkout stays unavailable in both channels',async()=>{
  const a=await run('I want to pay now','en',hiring);assert.match(a.reply,/aren’t available/);
  const b=await run('Chị muốn thanh toán','vi',[user('Chị cần hai thợ nail')]);assert.match(b.reply,/chưa nhận thanh toán/);
});
test('beauty hiring beyond nails retains specific roles',async()=>{
  const a=await run('I need two estheticians and one massage therapist in Seattle');
  assert.equal(a.intent,'hire');assert.match(a.reply,/2 estheticians/);assert.match(a.reply,/1 massage therapist/);
});
test('browser rehearsal is explicit and invokes only the pure shared brain',()=>{
  const c=readFileSync(new URL('../src/components/chat/SmartChatSystem.tsx',import.meta.url),'utf8');
  assert.match(c,/const \[localRehearsal, setLocalRehearsal\] = useState\(false\)/);
  assert.match(c,/if \(!privateBeta \|\| pending.current\) return/);
  assert.match(c,/if \(privateBeta\) \{\s*if \(localRehearsal\)/);
  const r=readFileSync(new URL('../src/components/chat/sunshine5Rehearsal.ts',import.meta.url),'utf8');
  assert.match(r,/runBrain\(parseInput\(input\)\)/);assert.doesNotMatch(r,/fetch\(|supabase\.from|localStorage|sessionStorage/);
});
test('same bilingual callback guidance in both transports, while keeping hiring context',async()=>{
  const a=await run('Can you call me back tomorrow?','en',hiring);
  assert.equal(a.intent,'hire');assert.match(a.reply,/cannot verify a number or book a call/);assert.equal(a.draft,undefined);
  const b=await run('Em gọi lại cho chị được không?','vi',[user('Chị cần hai thợ nail full-time ở San Jose')]);
  assert.equal(b.intent,'hire');assert.match(b.reply,/chưa xác minh số hay đặt lịch/);
  const c=await run('Please cancel my callback','en',[...hiring,user('Call me back tomorrow')]);
  assert.match(c.reply,/withdraw/);assert.equal(c.intent,'hire');
  const d=await run('Write a job post','en',[...hiring,user('Call me back tomorrow'),user('Cancel my callback')]);
  assert.match(d.draft,/City: San Jose/);assert.match(d.draft,/2 nail technicians/);
});
test('a voice-shaped follow-up can continue the same chat history without repeating roles',async()=>{
  const chat=await rehearseSunshine({message:'I need two nail technicians full-time in San Jose',language:'en',history:[],channel:'chat'});
  const history=[user('I need two nail technicians full-time in San Jose'),ai(chat.reply)];
  const r=await voice(new Request('https://test.invalid/shared',{method:'POST',body:JSON.stringify({message:'One more pedicure specialist',language:'en',history,channel:'voice'})}));
  const next=await r.json();
  assert.match(next.reply,/2 nail technicians \(full-time\)/);assert.match(next.reply,/1 pedicure specialist/);assert.match(next.reply,/San Jose/);
  const draft=await rehearseSunshine({message:'Write a job post',language:'en',history:[...history,user('One more pedicure specialist'),ai(next.reply)],channel:'chat'});
  assert.match(draft.draft,/2 nail technicians/);assert.match(draft.draft,/1 pedicure specialist/);assert.match(draft.draft,/City: San Jose/);
  assert.equal(draft.saved,false);
});
