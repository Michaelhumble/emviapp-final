/**
 * Private rehearsal bridge. Vercel deployment protection remains enabled.
 * No production routes, user database credentials, model calls or listing mutations.
 */
// Keep this standalone Vercel ES module free of Deno-only TypeScript imports.
// The edge service independently validates the payload; this bridge validates at ingress.
const MAX_BODY_BYTES=16000;
const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const only=(v,keys)=>Object.keys(v).every(k=>keys.includes(k));
export function parsePreviewInput(raw){
  if(!record(raw)||!only(raw,['message','history','language','channel']))throw Error('invalid_request');
  const {message,language,channel}=raw;const history=raw.history??[];
  if(typeof message!=='string'||!message.trim()||message.length>1000||!['en','vi'].includes(language)||!['chat','voice'].includes(channel)||!Array.isArray(history)||history.length>6)throw Error('invalid_request');
  const turns=history.map(t=>{
    if(!record(t)||!only(t,['role','text'])||!['user','assistant'].includes(t.role)||typeof t.text!=='string'||!t.text.trim()||t.text.length>500)throw Error('invalid_history');
    return {role:t.role,text:t.text.trim()};
  });
  if(new TextEncoder().encode(JSON.stringify(turns)).length>8000)throw Error('history_too_long');
  return {message:message.trim(),history:turns,language,channel};
}

const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const json = (status, data) => new Response(JSON.stringify(data), {status,headers});


export function makePreviewHandler(conf, requester = fetch) {
  async function invoke(input, useModel = true) {
    const target = new URL(conf.url);
    // Fixed server configuration only, no user-provided URL, no redirects.
    if (target.protocol !== 'https:' || !/^[a-z0-9]+\.supabase\.co$/.test(target.hostname) ||
        target.pathname !== '/functions/v1/sunshine5-core-beta' || target.port || target.username || target.password || target.search || target.hash) {
      throw Error('bad_config');
    }
    const response = await requester(target, {method:'POST', redirect:'error',
      headers:{'Content-Type':'application/json', Authorization:'Bearer '+conf.key, apikey:conf.key, ...(useModel && conf.modelToken ? {'x-sunshine5-beta-token':conf.modelToken} : {})},
      body:JSON.stringify(input), signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw Error('upstream_unavailable');
    const data = await response.json();
    if (data.version !== '5.0.0-beta.1' || !['guidance','model'].includes(data.mode) || data.saved !== false ||
        data.published !== false || typeof data.reply !== 'string' || !Array.isArray(data.ctaButtons)) throw Error('invalid_upstream');
    return data;
  }
  return async (req) => {
    if (conf.environment !== 'preview' || conf.enabled !== 'true' || !conf.url || !conf.key) return json(404,{error:'not_found'});
    // Browser client posts from this preview only; never accept an ambient cross-site form submission.
    if (req.headers.get('sec-fetch-site') === 'cross-site') return json(403,{error:'cross_site'});
    if (req.method === 'GET') {
      // Fixed synthetic check, usable by an authorized preview inspector (no user input).
      try {
        const input = {message:'Anh muốn sang tiệm nail.',language:'vi', history:[]};
        const [chat,voice] = await Promise.all([invoke({...input,channel:'chat'},false),invoke({...input,channel:'voice'},false)]);
        const parity = JSON.stringify(chat) === JSON.stringify(voice);
        return json(parity && chat.intent === 'sell' ? 200 : 502, {version:chat.version,chatIntent:chat.intent,voiceIntent:voice.intent,parity,mode:chat.mode,saved:false,published:false});
      } catch { return json(502,{error:'shared_brain_unavailable'}); }
    }
    if (req.method !== 'POST') return json(405,{error:'method_not_allowed'});
    if (req.headers.get('origin') && req.headers.get('origin') !== new URL(req.url).origin) return json(403,{error:'cross_site'});
    if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return json(415,{error:'json_required'});
    if (Number(req.headers.get('content-length')) > MAX_BODY_BYTES) return json(413,{error:'request_too_large'});
    if (!req.body) return json(400,{error:'invalid_request'});
    let input;
    try {
      const reader = req.body.getReader(); const decoder = new TextDecoder('utf-8',{fatal:true});
      let buffer='', total=0;
      while(true) {
        const {done,value} = await reader.read(); if(done)break;
        total+=value.byteLength;
        if(total>MAX_BODY_BYTES){await reader.cancel();return json(413,{error:'request_too_large'});}
        buffer+=decoder.decode(value,{stream:true});
      }
      buffer+=decoder.decode();
      input=parsePreviewInput(JSON.parse(buffer));
      if(input.channel!=='chat')return json(400,{error:'invalid_channel'});
    } catch {return json(400,{error:'invalid_request'});}
    try { return json(200,await invoke(input)); } catch { return json(502,{error:'shared_brain_unavailable'}); }
  };
}
export default {
  fetch: makePreviewHandler({
    environment:process.env.VERCEL_ENV, enabled:process.env.SUNSHINE5_PREVIEW_ENABLED,
    url:process.env.SUNSHINE5_PREVIEW_URL, key:process.env.SUNSHINE5_PREVIEW_ANON_KEY, modelToken:process.env.SUNSHINE5_BETA_MODEL_TOKEN,
  }),
};
