import {pathToFileURL} from 'node:url'
import {appendFileSync} from 'node:fs'

// The database target is explicit. No silent fallback to production in CI.
export async function checkpoint(op,env=process.env,send=fetch){
  const {EMVI_SUPABASE_URL:baseUrl,EMVI_PUBLISHABLE_KEY:key,EMVI_WORKER_TOKEN:worker,EMVI_RUN_TOKEN:run}=env
  if(!['claim','checkpoint','finish'].includes(op)||!baseUrl||!key||!worker||(op!=='claim'&&!run))
    throw Error('Marketing controls are not configured.')
  let endpoint
  try{
    const url=new URL(baseUrl)
    if(url.protocol!=='https:'||!(/^[a-z0-9]{20}\.supabase\.co$/.test(url.hostname))||
       url.port||url.username||url.password||url.search||url.hash||(url.pathname!==''&&url.pathname!=='/'))
      throw Error('Invalid project URL')
    endpoint=url.origin+'/rest/v1/rpc/marketing_worker'
  }catch{throw Error('Set the exact Supabase project URL for this environment.')}
  const response=await send(endpoint,{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{'Content-Type':'application/json',apikey:key},
    body:JSON.stringify({op,worker_token:worker,run_token:run??null})
  })
  const data=response.ok?await response.json():null
  if(data?.ok!==true||!/^\d{4}-\d{2}-\d{2}$/.test(data.day)||
    (op==='claim'&&!/^[a-f0-9-]{36}$/.test(data.lease)))
    throw Error('Daily marketing blocked by founder controls or run limit.')
  return data
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const op=process.argv[2]
  const result=await checkpoint(op)
  if(op==='claim'){
    console.log('::add-mask::'+result.lease)
    appendFileSync(process.env.GITHUB_ENV,'EMVI_RUN_TOKEN='+result.lease+'\nEMVI_RUN_DAY='+result.day+'\n')
  }
}
