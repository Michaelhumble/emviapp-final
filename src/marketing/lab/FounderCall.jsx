import React,{useState,useRef} from 'react'

const messages={
  off:'Phone test disabled. Provider setup or approval is incomplete.',
  locked:'Access unavailable. Check founder controls and sign in again.',
  used:'The one test was reserved. Check Retell before taking any further action.',
  submitted:'Request accepted by Retell. This does not confirm an answer.',
  invalid:'Check the test configuration.',
  'check-status':'Result uncertain. Check Retell before proceeding. No automatic retry.'
}
export default function FounderCall({client,epoch}){
  const [status,set]=useState({}), [busy,wait]=useState(false)
  const lock=useRef(false)
  async function run(action){
    if(lock.current)return
    if(action==='call'&&(!/^\d{4}$/.test(status.last4)||!window.confirm('I control the phone ending '+status.last4+' and request one AI test call now. Provider charges may apply.')))return
    lock.current=true;wait(true)
    try{
      const result=await client.testCall(epoch,action,status.last4)
      set(result)
    }catch{set({state:'check-status'})}
    finally{lock.current=false;wait(false)}
  }
  const ready=status.state==='ready'
  return <details className="rounded-xl border bg-background p-4">
    <summary className="cursor-pointer font-medium">Call my phone · Founder only</summary>
    <p className="my-3 text-sm">One Retell AI test · Up to two minutes. Use fictional details. No salon numbers. Hang up to stop an active call. Pausing blocks new requests.</p>
    <p role="status" className="mb-2">{busy?'Checking…':ready?'Confirm this is your number ending '+status.last4:messages[status.state]}</p>
    <button type="button" className="rounded-xl border px-4 py-3" disabled={busy||['used','submitted','check-status'].includes(status.state)}
      onClick={()=>run(ready?'call':'check')}>{ready?'Call me once · Paid test':'Check setup without calling'}</button>
  </details>
}
