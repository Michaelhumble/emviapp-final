export const permissions = {
  research:'Research listings',write:'Draft stories',render:'Render video',
  review:'Approve copy',export:'Copy and export',backup:'Transfer originals',daily:'Daily background job'
}

export async function control(client,op,params={},signal){
  signal?.throwIfAborted()
  const query=client.rpc('marketing_control',{op,...params})
  const {data,error}=await query.abortSignal(signal?AbortSignal.any([signal,AbortSignal.timeout(8000)]):AbortSignal.timeout(8000))
  signal?.throwIfAborted()
  if(error||typeof data?.paused!=='boolean'||!data.epoch||!Array.isArray(data.permissions)||!Array.isArray(data.events)||!Array.isArray(data.active))
    throw Error('Founder controls unavailable. Check database setup and access.')
  if(data.ok!==true) throw Error('Action blocked. Refresh controls and check permissions or renew approval.')
  if(['check','approve','export'].includes(op)&&(data.paused||data.epoch!==params.expected))
    throw Error('Paused or changed. Review the latest settings.')
  if(op==='approve'&&!data.receipt)throw Error('Missing approval receipt.')
  return data
}

export async function proof(item,r){
  if(!r.checked||!r.en?.trim()||!r.vi?.trim()) throw Error('Check the draft before approval.')
  const body=JSON.stringify([item.id,r.platform,r.en,r.vi,r.permission===true,r.version??null])
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}

export async function authorizeCopy(client,epoch,item,r,signal,approve=false){
  if(!epoch||(!approve&&(!r.receipt||r.epoch!==epoch))) throw Error('New approval required.')
  const params={expected:epoch,creative_id:item.id,digest_hex:await proof(item,r)}
  if(!approve)params.approval_id=r.receipt
  const data=await control(client,approve?'approve':'export',params,signal)
  return {...r,receipt:approve?data.receipt:r.receipt,epoch}
}
