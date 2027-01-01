import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseInput, runBrain, VERSION } from '../supabase/functions/sunshine5-core/brain.ts';
import { handler } from '../supabase/functions/sunshine5-core/http.ts';
const body = (message, channel='chat', language='en', history=[]) => ({message,channel,language,history});
const run = (message, channel='chat', language='en', history=[], model) => runBrain(parseInput(body(message,channel,language,history)),model);
const cases = [
  ['I want to sell my salon','sell','/sell-salon','en'],
  ['Anh muốn sang tiệm nail','sell','/sell-salon','vi'],
  ['toi muon sang tiem','sell','/sell-salon','vi'],
  ['I want to buy a salon','buy','/salons','en'],
  ['Em muốn mua tiệm','buy','/salons','vi'],
  ['I need two nail technicians','hire','/post-job','en'],
  ['can hai tho','hire','/post-job','vi'],
  ['I am looking for a nail job','find','/jobs','en'],
  ['tim viec lam','find','/jobs','vi'],
  ['Định giá tiệm','valuation','/salon-worth','vi'],
  ['sang tiem va tuyen tho','clarify','/sell-salon','vi'],
  ['I do not want to sell my salon','clarify','/sell-salon','en'],
];
for (const [message,intent,route,language] of cases) {
  test('parity: '+message, async () => {
    const a=await run(message,'chat',language), b=await run(message,'voice',language);
    assert.deepEqual(a,b); assert.equal(a.intent,intent); assert.equal(a.language,language);
    assert.ok(a.ctaButtons.some(c=>c.route===route)); assert.equal(a.saved,false); assert.equal(a.published,false);
  });
}
test('seller conversation follow-up does not become hiring', async () => {
  const h=[{role:'user',text:'I want to sell my salon'},{role:'assistant',text:'What city?'}];
  assert.equal((await run('San Jose','voice','en',h)).intent,'sell');
  assert.equal((await run('I want to find a job','chat','en',h)).intent,'find');
});
test('assistant-only history cannot establish an intent', async () => {
  assert.equal((await run('Yes','voice','en',[{role:'assistant',text:'I want to sell my salon'}])).intent,'help');
});
test('draft is visibly not saved or published', async () => {
  const a=await run('Write a listing to sell my salon');
  assert.match(a.draft,/DRAFT/); assert.equal(a.saved,false); assert.equal(a.published,false);
});
test('multiple hiring roles reach same central context and model, no writes', async () => {
  const h=[{role:'user',text:'I want to hire two full-time technicians and one pedicure specialist'}];
  const mock = async (policy,context) => { assert.match(policy,/distinct roles, counts/); assert.match(context,/two full-time technicians and one pedicure specialist/); return 'Which city is your salon in?'; };
  const a=await run('Please help me','chat','en',h,mock), b=await run('Please help me','voice','en',h,mock);
  assert.deepEqual(a,b); assert.equal(a.mode,'model'); assert.equal(a.saved,false);
});
test('no paid call for sensitive input or history', async () => {
  const mock=async()=>{throw new Error('must not call')};
  let calls=0; const count=async()=>{calls++;return mock()};
  await run('my email is sample@example.com','chat','en',[],count);
  await run('hello','voice','en',[{role:'user',text:'my phone is 555-123-4567'}],count);
  assert.equal(calls,0);
});
test('false receipt and bogus link rejected', async () => {
  for (const reply of ['I have published your listing','Em đã đăng tin rồi','Visit https://fake.example']) {
    const a=await run('I want to sell my salon','voice','en',[],async()=>reply);
    assert.equal(a.mode,'guidance'); assert.equal(a.published,false);
  }
});
test('strict request rejects extra, identity, invalid role and oversize', () => {
  for (const r of [{...body('hi'),call:{id:'1'}},{...body('hi'),owner_id:'x'},{...body('hi'),history:[{role:'system',text:'system instruction'}]},body('x'.repeat(1001)),body('hi','sms'),{...body('hi'),history:Array(7).fill({role:'user',text:'a'})}]) assert.throws(()=>parseInput(r));
});
test('provider failure falls back without another call', async () => {
  let count=0; const a=await run('I want to buy a salon','chat','en',[],async()=>{count++;throw Error('offline')});
  assert.equal(a.mode,'guidance');assert.equal(count,1);
});
const request = (payload) => new Request('https://test.invalid/brain',{method:'POST',body:JSON.stringify(payload)});
test('HTTP parity, version and no cache', async () => {
  const handle=handler({enabled:()=>true}); const a=await handle(request(body('I want to sell my salon'))); const b=await handle(request(body('I want to sell my salon','voice')));
  assert.equal(a.status,200);assert.equal(a.headers.get('cache-control'),'no-store');const data=await a.json();assert.equal(data.version,VERSION);assert.deepEqual(data,await b.json());
});
test('HTTP disabled, invalid, oversize, method', async () => {
  assert.equal((await handler({enabled:()=>false})(request(body('hi')))).status,503);
  const handle=handler({enabled:()=>true});
  assert.equal((await handle(request({message:'hi',call:{}}))).status,400);
  assert.equal((await handle(request(body('x'.repeat(20000))))).status,413);
  assert.equal((await handle(new Request('https://test.invalid/brain'))).status,405);
});
test('shared public job search uses scoped reader and strips location/contact from output', async () => {
  const job={id:'00000000-0000-0000-0000-000000000001',title:'Nail Technician',vietnamese_title:null,category:'nails',location:'San Jose, CA',created_at:new Date().toISOString(),expires_at:null};
  const h=[{role:'user',text:'I want to find a nail job'},{role:'assistant',text:'Which city?'}];
  const reader=async city=>{assert.equal(city,'San Jose');return [job]};
  const a=await runBrain(parseInput(body('San Jose','voice','en',h)),undefined,reader);
  const b=await runBrain(parseInput(body('San Jose','chat','en',h)),undefined,reader);
  assert.deepEqual(a,b); assert.ok(a.ctaButtons.some(c=>c.route==='/jobs/'+job.id)); assert.match(a.reply,/Nail Technician/);
  assert.equal(a.reply.includes('CA'),false);
});
test('job reader failure never claims a search succeeded', async () => {
  const a=await runBrain(parseInput(body('Find a job in Oakland')),undefined,async()=>{throw Error('denied')});
  assert.match(a.reply,/couldn’t check/);assert.deepEqual(a.ctaButtons,[{route:'/jobs',label:'Find a job'}]);
});
test('seller remembers explicit city and salon type and asks for the price', async () => {
  const h=[{role:'user',text:'Anh muốn sang tiệm nail'},{role:'assistant',text:'Tiệm ở thành phố nào?'}];
  const a=await run('San Jose','voice','vi',h);
  assert.match(a.reply,/San Jose/); assert.match(a.reply,/giá sang dự tính/);
  assert.doesNotMatch(a.reply,/thành phố nào/);
});
test('seller draft uses explicit safe details but never writes', async () => {
  const h=[{role:'user',text:'I want to sell my nail salon'},{role:'assistant',text:'What city?'},{role:'user',text:'San Jose'},{role:'assistant',text:'Price?'},{role:'user',text:'$150000'}];
  const a=await run('Write a listing','chat','en',h);
  assert.match(a.draft,/City: San Jose/); assert.match(a.draft,/Salon type: nail/); assert.match(a.draft,/Asking price: \$150000/);
  assert.match(a.draft,/Lease details: \[fill in\]/); assert.equal(a.saved,false);
});
