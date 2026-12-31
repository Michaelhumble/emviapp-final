import CommunicationCenter from "./CommunicationCenter"
import InviteDesk from "./InviteDesk"
import React,{useEffect,useState} from 'react'

export default function Discovery({client,epoch,daily}){
  const [data,setData]=useState(null)
  const [version,bump]=useState(0)
  const [filter,select]=useState('review')
  const [busy,setBusy]=useState(false)
  const [error,report]=useState(false)
  async function load(chosen=null,choice=null){
    if(busy)return
    setBusy(true);report(false)
    try{
      const result=await client.discovery(epoch,chosen,choice)
      if(result.error||!Array.isArray(result.data?.leads))throw Error()
      setData(result.data)
    }catch{report(true);setData(null)}
    finally{setBusy(false)}
  }
  useEffect(()=>{void load()},[epoch])
  const groups={review:'To check',saved:'Saved',dismissed:'Dismissed'}
  const button='min-h-11 rounded-xl border px-3 py-2 text-sm font-medium disabled:opacity-50'
  const rows=data?.leads||[]
  return <section id="discovery" className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-primary">Sunshine · Private research</p>
        <h2 className="text-xl font-semibold">Nail job discovery</h2></div>
      <button className={button} disabled={busy} onClick={()=>load()}>Refresh leads</button>
    </header>
    <p className="text-sm text-muted-foreground">Check the source, then save a lead to prepare a private invitation. Moving a saved lead out of Saved closes its invitation or active preview. No messages or public listings are created.</p>
    <p role="status" className="text-sm">{error?'Could not refresh. Check founder access and retry.':busy?'Checking…':data?.last?'Last check · '+data.last.day+' Pacific · '+data.last.added+' new':'Waiting for first check'}{!daily?' · Daily research paused':''}</p>
    {data&&<CommunicationCenter client={client} epoch={epoch} rows={rows} version={version} select={select}/>}
    {data&&<InviteDesk client={client} epoch={epoch} rows={rows} onChange={()=>bump(n=>n+1)}/>}
    <div id="lead-filters" className="flex flex-wrap gap-2">{Object.entries(groups).map(([key,name])=>
      <button key={key} aria-pressed={filter===key} onClick={()=>select(key)} className={button+(filter===key?' bg-primary text-primary-foreground':'')}>{name} · {rows.filter(r=>r.decision===key).length}</button>)}</div>
    <div className="grid gap-3 sm:grid-cols-2">{rows.filter(r=>r.decision===filter).map(r=>
      <article key={r.id} className="min-w-0 rounded-xl border p-4 space-y-2 [overflow-wrap:anywhere]">
        <p className="text-sm font-medium text-primary">{r.city}</p>
        <h3 className="text-lg font-semibold">{r.business}</h3>
        <p>{r.role_name}</p>
        {r.decision==='saved'&&<details className="text-sm">
          <summary className="cursor-pointer py-3 font-medium">Prepare marketplace draft</summary>
          <p>Select and copy these three fields into the marketplace operator form when enabled. No contact details or permission transfer.</p>
          <textarea className="mt-2 w-full rounded-lg border bg-background p-2 text-base" readOnly rows={3}
            aria-label="Marketplace draft fields" onFocus={e=>e.target.select()}
            value={JSON.stringify({salon:r.business,city:r.city,role:r.role_name})}/>
        </details>}
        <p className="text-sm text-muted-foreground">Checked {r.day} · {r.posted?'Posted '+r.posted:'Posting date unknown'} · See owner invitations for confirmation status</p>
        <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-medium underline">Check {new URL(r.source_url).hostname} ↗</a>
        <div className="flex flex-wrap gap-2">{Object.entries({saved:'Save',review:'Return to review',dismissed:'Dismiss'}).filter(([key])=>key!==r.decision).map(([key,label])=>
          <button key={key} disabled={busy} className={button} onClick={()=>load(r.id,key)}>{label}</button>)}</div>
      </article>)}</div>
    <p className="text-xs text-muted-foreground">Leads leave this view after 30 days from posting or, if undated, discovery. Dismissing suppresses future matches until restored.</p>
  </section>
}
