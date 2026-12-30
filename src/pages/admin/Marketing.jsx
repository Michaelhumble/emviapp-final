import React, {useEffect, useRef, useState} from 'react'
import {Helmet} from 'react-helmet-async'
import {useAuth} from '@/context/auth'
import {supabase} from '@/integrations/supabase/client'
import {Button} from '@/components/ui/button'
import {ideas} from '../../marketing/ideas.mjs'
import {channels,today,pick,eligible,promote,research,review,packet,rewrite,checkMetrics} from '../../marketing/engine.mjs'

const box='rounded-2xl border bg-card text-card-foreground shadow-sm p-5 space-y-4'
const input='w-full rounded-lg border bg-background p-2 text-sm'
const fields='id,title,location,updated_at,status,created_at,expires_at,seed_tag'
const metrics=['visits','signups','posts','applications','hires']

export default function Marketing(){
  const {user,loading}=useAuth()
  const [allowed,setAllowed]=useState(null)
  const id=user?.id
  useEffect(()=>{
    let active=true
    setAllowed(null)
    if(id&&!loading) supabase.rpc('has_role',{_user_id:id,_role:'admin'})
      .then(({data,error})=>{if(active)setAllowed(!error&&data===true?id:false)},()=>{if(active)setAllowed(false)})
    return ()=>{active=false}
  },[id,loading])
  return <main className="min-h-screen bg-background text-foreground px-4 py-10">
    <Helmet><title>Marketing HQ · EmviApp</title><meta name="robots" content="noindex,nofollow"/></Helmet>
    {loading||id&&allowed===null?'Checking access…':id&&allowed===id?<Desk key={id} uid={id}/>:<a href="/login">Administrator sign-in required</a>}
  </main>
}

function Desk({uid}){
  const key='emvi:marketing:v1:'+uid
  const [state,set]=useState(()=>{
    try{return JSON.parse(localStorage.getItem(key))||{records:{}}}catch{return {records:{},paused:true,failed:true}}
  })
  const {records,paused}=state
  const [day,date]=useState(today)
  const [selected,select]=useState('o01')
  const [filter,filterBy]=useState('All')
  const [notice,say]=useState('')
  const [sample,show]=useState(null)
  const [busy,wait]=useState(false)
  const controller=useRef(null)
  useEffect(()=>{
    const timer=setInterval(()=>date(today()),60000)
    return ()=>{clearInterval(timer);controller.current?.abort()}
  },[])
  const picks=pick(day,records)
  const jobs=(sample?.local||[]).filter(j=>eligible(j))
  const list=[...ideas,...jobs.map(j=>({id:'j'+j.id,topic:'Listing promotion',owner:false}))]
  const job=jobs.find(j=>'j'+j.id===selected)
  const item=ideas.find(x=>x.id===selected)||(job?promote(job):ideas[0])
  const r=records[item.id]||{en:item.en,vi:item.vi,platform:'facebook',version:job?.updated_at}
  const totals=Object.values(records).reduce((sum,x)=>{
    for(const k of metrics) sum[k]=(sum[k]||0)+(x.metrics?.[k]||0)
    return sum
  },{})
  function save(next){
    try{
      if(state.failed) throw Error()
      localStorage.setItem(key,JSON.stringify(next))
      set(next)
    }catch{say('Browser storage unavailable. Changes could not be saved.')}
  }
  function update(change){
    say('')
    save({...state,records:{...records,[item.id]:{...r,approved:null,checked:false,...change}}})
  }
  function choose(id){select(id);say('')}
  async function run(fn){
    wait(true);say('')
    const c=controller.current=new AbortController()
    try{await fn(c.signal)}catch(e){if(!c.signal.aborted)say(e.message||'Operation failed. Please retry.')}
    finally{wait(false)}
  }
  async function verify(signal){
    let fresh
    if(job){
      const {data,error}=await supabase.from('jobs').select(fields).eq('id',job.id).abortSignal(signal).single()
      if(error||!data) throw Error('Cannot confirm listing. Refresh the sample.')
      fresh=data
    }
    signal.throwIfAborted()
    return review(item,r,paused,fresh)
  }
  const shown=list.filter(x=>filter==='All'||(filter==='Approved'?records[x.id]?.approved:filter==='Owners'?x.owner:filter==='Techs'?!x.owner&&!x.id.startsWith('j'):!records[x.id]?.approved))
  return <div className="mx-auto max-w-6xl space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-primary font-semibold">EmviApp / San Jose pilot</p>
      <h1 className="text-3xl font-semibold tracking-tight">Marketing HQ</h1>
      <p className="text-sm text-muted-foreground">Admin · Saved on this browser · $0 external AI budget · Publishing off</p></div>
      <Button variant={paused?'default':'outline'} onClick={()=>{controller.current?.abort();say('');save({...state,paused:!paused})}}>{paused?'Resume work':'Pause engine'}</Button>
    </header>
    {paused&&<p role="status">Paused. Drafting, approvals and copy actions are disabled.</p>}
    <fieldset disabled={paused||busy} className="space-y-5 min-w-0">
      <section className={box}>
        <h2 className="font-semibold">Daily shortlist · {day} Pacific</h2>
        <div className="flex flex-wrap gap-2">{picks.map(x=><Button key={x.id} variant="secondary" onClick={()=>{filterBy('All');choose(x.id)}}>{x.owner?'Owner':'Tech'} · {x.topic}</Button>)}
        {!picks.length&&'All originals reviewed.'}</div>
        <p className="text-sm text-muted-foreground">Rotates untested drafts first, then uses posts or applications per visit. Refreshes while this page is open.</p>
        <Button variant="outline" onClick={()=>run(async signal=>{
          const {data,error}=await supabase.from('jobs').select(fields).eq('status','active').is('seed_tag',null).order('created_at',{ascending:false}).limit(100).abortSignal(signal)
          signal.throwIfAborted()
          if(error) throw Error('Listing sample unavailable.')
          show(research(data));choose('o01');filterBy('All')
        })}>Check local hiring topics</Button>
        {sample&&<><p>{jobs.length} Bay Area matches among up to 100 recent active listings. Title mentions · {sample.signals.map(([n,v])=>n+' '+v).join(' · ')||'None found'}</p>
        {jobs.map(j=><button className="block text-left text-primary underline" key={j.id} onClick={()=>choose(promote(j).id)}>Review {j.title} · {j.location}</button>)}</>}
      </section>
      <div className="grid gap-5 md:grid-cols-[17rem_1fr]">
        <aside className={box}>
          <select aria-label="Filter drafts" className={input} value={filter} onChange={e=>filterBy(e.target.value)}>
            {['All','Owners','Techs','Pending','Approved'].map(x=><option key={x}>{x}</option>)}
          </select>
          <div className="max-h-52 overflow-auto md:max-h-[38rem]">{shown.map(x=><button key={x.id} aria-pressed={item.id===x.id} className={'block text-left w-full p-3 text-sm rounded-lg '+(item.id===x.id?'bg-primary text-primary-foreground':'hover:bg-muted')} onClick={()=>choose(x.id)}>
            {records[x.id]?.approved?'✓ ':''}{x.id.slice(0,5)} · {x.topic}</button>)}{!shown.length&&'No drafts here yet.'}</div>
        </aside>
        <article className={box}>
          <div className="flex justify-between gap-2"><h2 className="text-xl font-semibold">{item.topic}</h2><span>{r.approved?'Approved':'Draft'}</span></div>
          {job&&<a href={'/jobs/'+job.id} target="_blank" rel="noreferrer" className="underline">{job.title} · {job.location}</a>}
          <label className="block">Channel<select className={input} value={r.platform} onChange={e=>update({platform:e.target.value,permission:false})}>{channels.map(x=><option key={x}>{x}</option>)}</select></label>
          {['vi','en'].map(lang=><label className="block" key={lang}>{lang==='vi'?'Tiếng Việt':'English'}
            <textarea lang={lang} rows={4} maxLength={500} className={input} value={r[lang]} onChange={e=>update({[lang]:e.target.value,permission:false})}/></label>)}
          {!job&&<Button variant="outline" onClick={()=>run(async signal=>{
            const copy=await rewrite(item,window.LanguageModel,signal)
            signal.throwIfAborted();update(copy)
          })}>Rewrite with on-device AI</Button>}
          <details><summary className="cursor-pointer font-medium">Caption, tracked links & vertical video script</summary>
            <p className="my-3 text-sm">Film twice, one language per cut. Open on a clean nail station with the first sentence on screen. Read the rest over a screen recording of {item.owner?'Post a job':'Find jobs'}. End with the call to action below. Use cleared footage and hide personal details.</p>
            <pre className="whitespace-pre-wrap break-all text-sm bg-muted rounded-lg p-4">{packet(item,r)}</pre>
          </details>
          {job&&<label className="block"><input type="checkbox" checked={!!r.permission} onChange={e=>update({permission:e.target.checked,version:job.updated_at})}/> I verified current owner permission for this copy and channel.</label>}
          <label className="block"><input type="checkbox" checked={!!r.checked} onChange={e=>update({checked:e.target.checked})}/> I verified both languages, facts and privacy.</label>
          <div className="flex flex-wrap gap-2">
            <Button disabled={!r.checked||!!job&&!r.permission||!!r.approved} onClick={()=>run(async signal=>update(await verify(signal)))}>Approve draft</Button>
            <Button variant="outline" disabled={!r.approved} onClick={()=>run(async signal=>{await verify(signal);await navigator.clipboard.writeText(packet(item,r));say('Copied both captions. Nothing published.')})}>Copy approved pair</Button>
            <Button variant="ghost" onClick={()=>update({en:item.en,vi:item.vi,permission:false})}>Reset copy</Button>
          </div>
          <p role="status" className="text-sm text-primary">{busy?'Working…':notice}</p>
        </article>
      </div>
      <section className={box}>
        <h2 className="font-semibold">Campaign results · manual totals</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">{metrics.map(k=><div className="rounded-xl bg-muted p-3" key={k}><strong className="block text-2xl">{totals[k]??'—'}</strong>{k}</div>)}</div>
        <p>Update lifetime counts for {item.topic} across channels. Use confirmed outcomes only.</p>
        <form key={item.id} className="flex flex-wrap gap-3 items-end" onSubmit={e=>{
          e.preventDefault()
          const data=new FormData(e.currentTarget)
          try{const m=checkMetrics(Object.fromEntries(metrics.map(k=>[k,Number(data.get(k))])))
            save({...state,records:{...records,[item.id]:{...r,metrics:m}}})
          }catch(err){say(err.message)}
        }}>{metrics.map(k=><label className="w-28" key={k}>{k}<input className={input} type="number" min="0" name={k} required defaultValue={r.metrics?.[k]??0}/></label>)}<Button>Save counts</Button></form>
      </section>
    </fieldset>
  </div>
}
