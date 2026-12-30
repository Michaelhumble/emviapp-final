import {pathToFileURL} from 'node:url'
import {appendFileSync} from 'node:fs'

export async function checkpoint(op,env=process.env,send=fetch){
  const {EMVI_PUBLISHABLE_KEY:key,EMVI_WORKER_TOKEN:worker,EMVI_RUN_TOKEN:run}=env
  if(!key||!worker||(op!=='claim'&&!run))throw Error('Marketing controls are not configured.')
  const response=await send('https://wwhqbjrhbajpabfdwnip.supabase.co/rest/v1/rpc/marketing_worker',{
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
