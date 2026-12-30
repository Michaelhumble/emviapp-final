import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/sunshine.js';
import {conversation,askSunshine} from '../src/components/chat/sunshineStream.ts';

test('bounded memory skips failed exchanges',()=>{
  const messages=Array.from({length:12},(_,i)=>({isUser:i%2===0,text:String(i),failed:i===11}));
  const history=conversation(messages,'now');
  assert.deepEqual(history.map(m=>m.content),['2','3','4','5','6','7','8','9','now']);
  assert.equal(history.at(-1).role,'user');
  assert.equal(conversation(messages.map(m=>({...m,text:'a'.repeat(2000)})),'now').length,3);
});

test('chat requests and streamed output with simulated providers',async t=>{
  Object.assign(process.env,{OPENAI_API_KEY:'fake',NEXT_PUBLIC_SUPABASE_ANON_KEY:'fake',NEXT_PUBLIC_SUPABASE_URL:'https://db.example',VERCEL_ENV:'preview'});
  const old=global.fetch;
  t.after(()=>{global.fetch=old;});
  let reply,rows=[],last,db;
  const headers={'content-type':'application/json',host:'preview.example',origin:'https://preview.example'};
  function stream(parts,reason='stop'){
    return new Response([...parts.map(delta=>({delta})),{delta:{},finish_reason:reason}].map(v=>'data: '+JSON.stringify({choices:[v]})+'\n\n').join('')+'data: [DONE]\n\n');
  }
  function call(name,args){
    const json=JSON.stringify(args);
    reply=stream([{tool_calls:[{function:{name,arguments:json.slice(0,5)}}]},{tool_calls:[{function:{arguments:json.slice(5)}}]}],'tool_calls');
  }
  global.fetch=async(url,options)=>{
    if(url==='/api/sunshine'){
      let status=200,content='',type='';
      await handler({headers,method:'POST',body:JSON.parse(options.body)},{
        setHeader(k,v){if(k==='Content-Type')type=v},on(){},write(s){content+=s},end(){},status(n){status=n;return this}
      });
      return new Response(content,{status,headers:{'Content-Type':type}});
    }
    if(String(url).startsWith('https://db.example/')){
      db=url;
      return rows===null?new Response('',{status:403}):Response.json(rows);
    }
    assert.equal(url,'https://api.openai.com/v1/chat/completions');
    last=JSON.parse(options.body);
    return reply;
  };
  let output;
  const run=()=>askSunshine([{text:'Tìm việc nail',isUser:true},{text:'Ở đâu?',isUser:false}],'San Jose','vi',new AbortController().signal,v=>output=v);
  reply=stream([{content:'Dạ '},{content:'chị!'}]);
  await run();
  assert.equal(output.text,'Dạ chị!');
  assert.equal(last.messages[1].content,'Tìm việc nail');
  assert.equal(last.store,false);
  const args={kind:'jobs',keyword:'nail',location:'San Jose',language:'vi'};
  const row={id:'10000000-0000-4000-8000-000000000000',title:'Nail artist',status:'active',seed_tag:null,location:'San Jose',created_at:new Date().toISOString()};
  rows=[row,{...row,seed_tag:'seed'},{...row,title:'Demo nail'},{...row,location:'Boston'},{...row,expires_at:'2020-01-01'},{...row,status:'inactive'}];
  call('search',args);await run();
  assert.equal(output.ctaButtons.length,2);
  assert.equal(output.ctaButtons[0].route,'/jobs/'+row.id);
  assert.ok(!db.search.includes('contact'));
  rows=[];call('search',args);await run();assert.match(output.text,/chưa thấy/);
  rows=null;call('search',args);await run();assert.match(output.text,/chưa kiểm tra/);
  rows=[{...row,salon_name:'Lotus nails',city:'San Jose',state:'CA',is_private:true}];
  call('search',{...args,kind:'salons'});await run();assert.equal(output.ctaButtons.length,1);
  call('profit',{revenue:65000,expenses:54000,language:'vi'});await run();assert.match(output.text,/11,000/);
  reply=new Response('',{status:401});await assert.rejects(run,/503/);
  reply=stream([{content:'incomplete'}],'length');await assert.rejects(run);
  await assert.rejects(run,/429/);
  const bad=await fetch('/api/sunshine',{body:JSON.stringify({turns:[{role:'developer',content:'test'}]})});
  assert.equal(bad.status,400);
  process.env.VERCEL_ENV='production';
  const prod=await fetch('/api/sunshine',{body:'{}'});assert.equal(prod.status,404);
});
