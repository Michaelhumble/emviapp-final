import PhoneInbox from './PhoneInbox'
import FounderCall from './FounderCall'
import VoiceIntake from './VoiceIntake'
import React,{useEffect,useRef,useState} from 'react'
import {summarize,readTotals} from './communication.mjs'

export default function CommunicationCenter({client,epoch,rows,version,select,goToLeads,onSummary}){
  const [desk,set]=useState(null),[busy,wait]=useState(false),[msg,say]=useState('')
  const [report,show]=useState(undefined)
  const seq=useRef(0)
  const button='min-h-11 rounded-xl border px-3 text-sm font-medium disabled:opacity-50'
  async function load(id=null,decision='list'){
    const n=++seq.current
    wait(true)
    try{
      const {data,error}=await client.communications(epoch,id,decision)
      if(n!==seq.current)return
      if(error||!Array.isArray(data?.calls)||!data.stages)throw Error()
      set(data);say(decision==='list'?'':'Outcome saved. No call placed.')
    }catch{
      if(n===seq.current){set(null);say('Queue unavailable. Refresh founder controls before taking action.')}
    }finally{if(n===seq.current)wait(false)}
  }
  useEffect(()=>{
    void load()
    const timer=setInterval(()=>{if(!document.hidden)void load()},60000)
    const focus=()=>void load()
    window.addEventListener('focus',focus)
    return ()=>{seq.current++;clearInterval(timer);window.removeEventListener('focus',focus)}
  },[epoch,rows,version,client])
  const s=desk&&summarize(rows,desk)
  useEffect(()=>{
    const summary=desk&&summarize(rows,desk)
    onSummary?.(summary?{epoch,callbacks:summary.queue.length,waiting:summary.waiting,active:summary.active,ready:summary.ready,checked:desk.checked}:null)
  },[desk,rows,epoch,onSummary])
  useEffect(()=>()=>onSummary?.(null),[onSummary])
  return <section className="space-y-4 rounded-2xl border border-violet-200 bg-violet-50/50 p-4">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-lg font-semibold">Founder Communication Center</h3>
      <button className={button} disabled={busy} onClick={()=>load()}>Refresh inbox</button>
    </header>
    <p className="text-sm" role="status">{busy?'Checking requests…':msg||(desk&&'Private preview · Checked '+new Date(desk.checked).toLocaleTimeString())}</p>
    {s&&<>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[[s.review,'To review','review'],[s.saved,'Saved','saved'],[s.waiting,'Invited','saved'],[s.active,'Confirmed previews','saved']].map(([n,label,key])=>
          <button key={label} className="rounded-xl border bg-background p-3 text-left text-sm" onClick={()=>{if(goToLeads)goToLeads(key);else{select(key);document.getElementById('lead-filters')?.scrollIntoView({block:'center'})}}}>
            <b className="block text-2xl">{n}</b>{label}</button>)}
      </div>
      <VoiceIntake client={client} epoch={epoch}/>
      <FounderCall client={client} epoch={epoch}/>
      <PhoneInbox key={epoch} client={client} epoch={epoch}/>
      <h4 className="font-semibold">Requested callbacks · {s.queue.length}</h4>
      {!s.queue.length&&<p className="text-sm">No calls waiting. {s.ready} saved leads available for invitation review.</p>}
      {!!s.queue.length&&<p className="text-sm">Refresh first. Use only the original verified phone thread for one human call. Skip if uncertain. No AI calls or automatic retries.</p>}
      {s.queue.map(c=><article key={c.id} className="space-y-2 rounded-xl border bg-background p-4 [overflow-wrap:anywhere]">
        <h4 className="font-semibold">{c.salon.business} · {c.salon.city}</h4>
        <p>{c.language==='vi'?'Tiếng Việt':'English'} · Before {new Date(c.until).toLocaleString()}</p>
        <p className="text-sm">{c.language==='vi'?'Dạ, em gọi từ EmviApp theo yêu cầu của tiệm. Bây giờ anh chị tiện nói chuyện về tin tuyển thợ không ạ?':'Hi, I’m calling from EmviApp about the help you requested. Is now a good time to talk about your listing?'}</p>
        <div className="flex flex-wrap gap-2">{[['reached','Spoke'],['missed','No answer'],['stop','Stop for this lead']].map(([op,label])=>
          <button className={button} disabled={busy} key={op} onClick={()=>{if(window.confirm(label+' · Close this request for '+c.salon.business+'?'))void load(c.id,op)}}>{label}</button>)}</div>
      </article>)}
      <p className="text-xs">Counts overlap. A confirmed preview stays private. Public postings, applications and hires are tracked separately.</p>
      <details className="rounded-xl border bg-background p-3">
        <summary className="cursor-pointer py-2 font-medium">Marketplace results · {report?'Manual snapshot':'Not connected'}</summary>
        {report&&<div className="space-y-2 py-3">
          <p>Invited jobs posted in the preceding 30 days · {new Date(report.asOf).toLocaleString()}</p>
          <p>{report.published} published · {report.open} open · {report.applications} applications · {report.hired} marked hired</p>
        </div>}
        <label className="text-sm">Paste aggregate totals from the marketplace operator screen when enabled. This view resets on reload.
          <input className="mt-2 w-full rounded-xl border bg-background p-3 text-base" placeholder="Paste totals" value="" onChange={()=>{}} onPaste={e=>{e.preventDefault();show(readTotals(e.clipboardData.getData('text/plain')))}}/>
        </label>
        {report===null&&<p role="alert">Use a valid report from the last 24 hours.</p>}
      </details>
    </>}
  </section>
}
