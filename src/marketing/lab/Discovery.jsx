import CommunicationCenter from "./CommunicationCenter"
import InviteDesk from "./InviteDesk"
import React,{useEffect,useState} from 'react'

export default function Discovery({client,epoch,daily,section=null,navigate,onSummary,onCommunicationSummary,refreshToken=0}){
  const [data,setData]=useState(null)
  const [version,bump]=useState(0)
  const [filter,select]=useState('review')
  const [search,setSearch]=useState('')
  const [page,setPage]=useState(0)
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
  useEffect(()=>{void load()},[epoch,refreshToken])
  const groups={review:'To check',saved:'Saved',dismissed:'Dismissed'}
  const button='min-h-11 rounded-xl border px-3 py-2 text-sm font-medium disabled:opacity-50'
  const rows=data?.leads||[]
  const matched=rows.filter(r=>r.decision===filter&&[r.business,r.city,r.role_name].some(value=>String(value||'').toLowerCase().includes(search.trim().toLowerCase())))
  const pageSize=8
  const lastPage=Math.max(0,Math.ceil(matched.length/pageSize)-1)
  const currentPage=Math.min(page,lastPage)
  const visibleRows=section?matched.slice(currentPage*pageSize,(currentPage+1)*pageSize):matched
  function selectFilter(key){select(key);setPage(0);setSearch('')}
  const leadView=!section||section==='leads'
  const communicationView=!section||section==='communications'
  useEffect(()=>{
    onSummary?.(data?{review:data.leads.filter(r=>r.decision==='review').length,saved:data.leads.filter(r=>r.decision==='saved').length,epoch,last:data.last?{day:data.last.day,added:data.last.added}:null}:null)
  },[data,onSummary,epoch])
  useEffect(()=>()=>onSummary?.(null),[onSummary])
  function goToLeads(key){
    selectFilter(key)
    if(section&&navigate){navigate('leads');requestAnimationFrame(()=>document.getElementById('lead-filters')?.scrollIntoView({block:'start'}))}
    else document.getElementById('lead-filters')?.scrollIntoView({block:'center'})
  }
  return <section id="discovery" className="rounded-2xl border bg-card p-5 shadow-sm space-y-4">
    <div hidden={!leadView} className="space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-primary">Sunshine · Private research</p>
        <h2 className="text-xl font-semibold">Nail job discovery</h2></div>
      <button className={button} disabled={busy} onClick={()=>load()}>Refresh leads</button>
    </header>
    <p className="text-sm text-muted-foreground">Check the source, then save a lead to prepare a private invitation. Moving a saved lead out of Saved closes its invitation or active preview. No messages or public listings are created.</p>
    <p role="status" className="text-sm">{error?'Could not refresh. Check founder access and retry.':busy?'Checking…':data?.last?'Last check · '+data.last.day+' Pacific · '+data.last.added+' new':'Waiting for first check'}{!daily?' · Daily research paused':''}</p>
    </div>
    <div hidden={!communicationView} className="space-y-4">
      {data?<><CommunicationCenter client={client} epoch={epoch} rows={rows} version={version} select={select} goToLeads={goToLeads} onSummary={onCommunicationSummary}/>
        <InviteDesk client={client} epoch={epoch} rows={rows} onChange={()=>bump(n=>n+1)}/></>:<div><p role="status">{busy?'Checking…':error?'Could not load communications. Check founder access.':'Waiting for discovery data.'}</p><button className={button} disabled={busy} onClick={()=>load()}>Refresh</button></div>}
    </div>
    <div hidden={!leadView} className="space-y-4">
    <div id="lead-filters" className="flex flex-wrap gap-2">{Object.entries(groups).map(([key,name])=>
      <button key={key} aria-pressed={filter===key} onClick={()=>selectFilter(key)} className={button+(filter===key?' bg-primary text-primary-foreground':'')}>{name} · {rows.filter(r=>r.decision===key).length}</button>)}</div>
    {section&&<div className="flex flex-wrap items-center justify-between gap-3">
      <label className="min-w-0 flex-1"><span className="sr-only">Search leads</span><input className="w-full min-h-11 rounded-lg border bg-background p-3" value={search} placeholder="Search business, city or role" onChange={e=>{setSearch(e.target.value);setPage(0)}}/></label>
      <span className="text-sm text-muted-foreground">{matched.length} matching leads</span>
    </div>}
    <div className="grid gap-3 sm:grid-cols-2">{visibleRows.map(r=>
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
    {!matched.length&&!busy&&data&&<p className="text-sm text-muted-foreground">No matching leads in this view.</p>}
    {section&&matched.length>pageSize&&<div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm">Showing {currentPage*pageSize+1}–{Math.min((currentPage+1)*pageSize,matched.length)} of {matched.length}</span>
      <div className="flex gap-2"><button className={button} disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>Previous</button><button className={button} disabled={currentPage===lastPage} onClick={()=>setPage(currentPage+1)}>Next</button></div>
    </div>}
    <p className="text-xs text-muted-foreground">Leads leave this view after 30 days from posting or, if undated, discovery. Dismissing suppresses future matches until restored.</p>
    </div>
  </section>
}
