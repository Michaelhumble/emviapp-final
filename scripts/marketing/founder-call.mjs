import {browserKey} from '../../src/marketing/lab/prelaunch-key.mjs'
const gate='https://zuzjpgmmszztlcstulgd.supabase.co/rest/v1/rpc/emvi_test_call'
const uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const phone=/^\+1[2-9]\d{2}[2-9]\d{6}$/
export async function founderCall(req,env,send=fetch){
  if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='codex/discovery-prelaunch-7c50167')return [404,'off']
  const {authorization}=req.headers
  if(req.method!=='POST'||!/^Bearer [A-Za-z0-9._-]+$/.test(authorization||''))return [403,'locked']
  const {action,epoch,confirm}=req.body||{}
  if(typeof epoch!=='string'||!uuid.test(epoch)||!['check','call'].includes(action)||
    Object.keys(req.body).some(k=>!['action','epoch','confirm'].includes(k)))return [400,'invalid']
  const {EMVI_RETELL_KEY:key,EMVI_RETELL_NUMBER:from,EMVI_FOUNDER_TEST_NUMBER:to,EMVI_RETELL_TEST_AGENT:agent}=env
  if(env.EMVI_FOUNDER_CALL!=='one-test'||!key||!phone.test(from)||!phone.test(to)||from===to||
    !/^[A-Za-z0-9_-]{5,100}$/.test(agent||''))return [503,'off']
  const dial=action==='call'
  if(dial&&confirm!=='one-ai-call-'+to.slice(-4))return [400,'invalid']
  let receipt
  try{
    const r=await send(gate,{method:'POST',redirect:'error',signal:AbortSignal.timeout(6000),
      headers:{authorization,apikey:browserKey,'Content-Type':'application/json'},
      body:JSON.stringify({expected:epoch,reserve:dial})})
    if(!r.ok)return [403,'locked']
    receipt=await r.json()
  }catch{return [503,'check-status']}
  if(receipt==='used')return [409,'used']
  if(!dial&&receipt==='ready')return [200,'ready',to.slice(-4)]
  if(!dial||typeof receipt!=='string'||!uuid.test(receipt))return [403,'locked']
  const hangup={action:{type:'hangup'}}
  try{
    const r=await send('https://api.retellai.com/v2/create-phone-call',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({from_number:from,to_number:to,override_agent_id:agent,
        override_agent_version:'latest_published',idempotency_key:receipt,
        agent_override:{
          agent:{max_call_duration_ms:120000,ring_duration_ms:20000,data_storage_setting:'basic_attributes_only',
            voicemail_option:hangup,ivr_option:hangup},
          retell_llm:{begin_message:'Dạ, em là Sunshine, trợ lý AI của EmviApp. Anh Michael muốn thử bằng tiếng Việt hay tiếng Anh ạ?',
            general_tools:[{type:'end_call',name:'end_call',description:'End the test immediately on stop, wrong person, request for human help, or completion.'}]}
        }})
    })
    if(!r.ok)return [502,'check-status']
    const data=await r.json()
    if(!data.call_id||data.call_status==='error')return [502,'check-status']
    return [202,'submitted']
  }catch{return [502,'check-status']}
}
