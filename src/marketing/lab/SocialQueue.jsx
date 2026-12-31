import React,{useState,useEffect,useCallback} from 'react'
import {Button} from '@/components/ui/button'
export default function SocialQueue({client}){
 const [status,setStatus]=useState(null),[busy,setBusy]=useState(true),[error,setError]=useState('')
 const load=useCallback(async()=>{
  setBusy(true);setError('');setStatus(null)
  try{
   const {data,error:failure}=await client.socialStatus()
   if(failure||!data||!Array.isArray(data.candidates)||!Array.isArray(data.deliveries))throw Error('Unavailable')
   setStatus(data)
  }catch{setError('Queue status unavailable. Publishing status is not confirmed.')}
  finally{setBusy(false)}
 },[client])
 useEffect(()=>{load()},[load])
 const deliveries=status?.deliveries||[]
 const sum=state=>deliveries.filter(d=>d.state===state).reduce((n,d)=>n+Number(d.count||0),0)
 return <section className="mx-auto mb-6 max-w-6xl rounded-2xl border bg-card p-5 shadow-sm" aria-label="Sunshine social autopilot">
  <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-semibold">Sunshine social autopilot</h2><p className="mt-1 text-sm text-muted-foreground">Daily bilingual production · Prelaunch only</p></div><Button variant="outline" disabled={busy} onClick={load}>{busy?'Checking…':'Refresh'}</Button></div>
  {error&&<p role="alert" className="mt-4 text-sm font-semibold text-destructive">{error}</p>}
  {status&&<>
   <p className="mt-3 rounded-lg border p-3 text-sm font-medium">{status.paused?'Founder stop is active.':status.facebook_release_enabled?'Facebook release gate enabled; delivery receipts are the source of truth.':'External publishing is locked until the Page connection and release gate are verified.'}</p>
   <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
    {[[status.candidates.length,'Drafts'],[status.candidates.filter(x=>x.review==='passed').length,'Editorial passes'],[sum('blocked'),'Blocked deliveries'],[sum('published'),'Confirmed published']].map(([n,label])=><div key={label} className="rounded-lg border p-3"><p className="text-2xl font-semibold tabular-nums">{n}</p><p className="text-sm text-muted-foreground">{label}</p></div>)}
   </div>
   <p className="mt-3 text-xs text-muted-foreground">Pacific day: {status.day}. Story review is script review, not finished video approval.</p>
   <div className="mt-4 space-y-2">
    {status.candidates.map(c=><details key={c.slot} className="rounded-lg border p-3"><summary className="cursor-pointer font-medium">{c.topic} <span className="ml-2 text-xs font-normal text-muted-foreground">· {c.review==='passed'?'Reviewed':c.review==='held'?'Held':'Pending'}</span></summary><div className="mt-3 grid gap-3 sm:grid-cols-2"><div><h3 className="text-xs font-semibold">English</h3><p className="mt-1 whitespace-pre-wrap text-sm">{c.en}</p></div><div><h3 className="text-xs font-semibold">Tiếng Việt</h3><p className="mt-1 whitespace-pre-wrap text-sm">{c.vi}</p></div></div>{c.note&&<p className="mt-3 text-xs text-muted-foreground">{c.note}</p>}</details>)}
    {!status.candidates.length&&<p className="text-sm text-muted-foreground">No drafts for this Pacific day yet.</p>}
   </div>
   {!!deliveries.length&&<div className="mt-4 flex flex-wrap gap-2">{deliveries.map(d=><span key={d.channel+':'+d.state} className="rounded-full border px-3 py-1 text-xs capitalize">{d.channel} · {d.count} {d.state}</span>)}</div>}
  </>}
 </section>
}
