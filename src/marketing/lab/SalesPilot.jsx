import React,{useEffect,useRef,useState} from 'react'
import {pilotSummary,canApprove,PILOT_CAP} from './sales-pilot.mjs'
import {preferenceLabel} from './callback-preference.mjs'

export default function SalesPilot({client,epoch,rows,version}){
  const [summary,setSummary]=useState(null),[busy,setBusy]=useState(false)
  const [message,setMessage]=useState(''),[checked,setChecked]=useState({})
  const seq=useRef(0),lock=useRef(false)
  const button='min-h-11 rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50'
  async function load(id=null,action='list'){
    if(lock.current)return
    const n=++seq.current;lock.current=true;setBusy(true)
    const verified=action==='approve'&&checked[id]===true
    setChecked({})
    try{
      const {data,error}=await client.salesPilot(epoch,id,action,verified)
      if(n!==seq.current)return
      const result=!error&&pilotSummary(rows,data)
      if(!result)throw Error('Unavailable')
      setSummary(result);setMessage(action==='approve'?'Selected for private pilot. No call placed.':action==='close'?'Request closed. No call placed.':'')
    }catch{if(n===seq.current){setSummary(null);setMessage('AI pilot queue unavailable or paused. No call can be made here.')}}
    finally{if(n===seq.current){lock.current=false;setBusy(false)}}
  }
  useEffect(()=>{
    void load()
    return ()=>{seq.current++;lock.current=false}
  },[epoch,rows,version,client])
  return <section className="space-y-3 rounded-2xl border bg-background p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><h4 className="font-semibold">Sunshine · AI sales pilot</h4><p className="text-sm text-muted-foreground">Private recruitment assistance · AI calls disabled</p></div>
      <button className={button} disabled={busy} onClick={()=>load()}>Refresh requests</button>
    </div>
    <p className="text-sm">A discovered or saved lead is not permission to call. Only an owner who explicitly requests an AI callback on their private invitation can be considered. Existing human callback requests remain separate.</p>
    <p className="text-sm" role="status">{busy?'Checking…':message}</p>
    {summary&&<>
      <div className="grid grid-cols-3 gap-2 text-sm">
        {[[summary.requested,'Owner requests'],[summary.approved,'Selected'],[summary.remaining,'Slots left']].map(([count,label])=><div key={label} className="rounded-xl border p-3"><b className="block text-xl">{count}</b>{label}</div>)}
      </div>
      <p className="text-xs text-muted-foreground">{summary.used} of {PILOT_CAP} total slots reserved. Closed or withdrawn selections do not refund a slot. Selection alone does not authorize or initiate a call.</p>
      {!summary.requests.length&&<p className="text-sm">No eligible AI callback requests waiting.</p>}
      {summary.requests.map(request=><article key={request.id} className="space-y-2 rounded-xl border p-3 [overflow-wrap:anywhere]">
        <b>{request.salon.business} · {request.salon.city}</b>
        <p className="text-sm">{request.salon.role_name} · {request.language==='vi'?'Tiếng Việt':'English'}</p>
        <p className="text-sm">{request.state==='approved'?'Selected for pilot':'Awaiting founder review'} · Until {new Date(request.until).toLocaleString()}</p>
        <p className="text-sm font-medium">Owner preference: {preferenceLabel(request)}</p>
        {request.preferred_at&&Date.parse(request.preferred_at)<=Date.now()&&<p role="status" className="text-sm">Requested time has passed. No automatic retry. Wait for a fresh owner request or close.</p>}
        <p className="text-xs text-muted-foreground">Preference only · no call booked or sent</p>
        {request.state==='requested'&&<>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={checked[request.id]===true} disabled={busy} onChange={e=>setChecked({...checked,[request.id]:e.target.checked})}/>I verified the original business invitation channel and the recipient’s authority to hire. I understand the phone number will require separate verification before calling.</label>
          <button className={button} disabled={!canApprove(request,summary,checked[request.id],busy)} onClick={()=>load(request.id,'approve')}>Select for pilot</button>
        </>}
        <button className={button} disabled={busy} onClick={()=>load(request.id,'close')}>Close request</button>
      </article>)}
    </>}
  </section>
}
