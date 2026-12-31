import {voices,greeting,instructions} from '../../src/marketing/audition.mjs'
const rpc='https://zuzjpgmmszztlcstulgd.supabase.co/rest/v1/rpc/marketing_speech_test'
export async function audition(req,env,send=fetch){
  if(env.VERCEL_ENV!=='preview')return [404,'Unavailable']
  if(req.method!=='POST')return [405,'POST only']
  const {authorization,apikey}=req.headers
  if(!/^Bearer [A-Za-z0-9._-]+$/.test(authorization||'')||!apikey)return [401,'Sign in again']
  const {voice,epoch,action}=req.body||{}
  if(!voices.includes(voice)||!['listen','generate'].includes(action)||!/^[-a-f0-9]{36}$/.test(epoch))
    return [400,'Unsupported test']
  async function check(op,audio){
    const r=await send(rpc,{method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
      headers:{authorization,apikey,'Content-Type':'application/json'},
      body:JSON.stringify({op,name:voice,expected:epoch,audio})})
    if(!r.ok)return {state:'locked'}
    return r.json()
  }
  const prior=await check('read')
  if(prior.state==='locked')return [403,'Founder verification and review permission required']
  if(prior.state==='ready')return [200,prior.clip]
  if(prior.state==='reserved')return [409,'Attempt already reserved. No automatic retry.']
  const key=env.EMVI_VOICE_TEST_API_KEY?.trim()
  if(!key)return [503,'Voice generation is off. The dedicated preview API key is missing.']
  if(prior.state!=='empty'||action!=='generate')return [404,'No recording yet']
  const permit=await check('reserve_preview')
  if(permit.state!=='new')return [409,'Test stopped or previously requested']
  const response=await send('https://api.openai.com/v1/audio/speech',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(24000),
    headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify({model:'gpt-4o-mini-tts',input:greeting,voice,instructions,response_format:'mp3'})
  })
  if(response.status===401)return [503,'OpenAI rejected the preview credential (401). Generation stopped. Check the preview key and project access.']
  if(!response.ok)return [502,'OpenAI returned '+response.status+'. No automatic retry.']
  const bytes=Buffer.from(await response.arrayBuffer())
  if(bytes.length<750||bytes.length>450000||!(bytes.toString('ascii',0,3)==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224)))
    return [502,'Unexpected audio format']
  const result=await check('save',bytes.toString('base64'))
  return result.state==='ready'?[200,result.clip]:[409,'Test stopped before saving']
}
