import Discovery from "../../marketing/lab/Discovery"
import Studio from '../../marketing/lab/Studio'
import Audition from '../../marketing/lab/Audition'
import DraftPreview from './DraftPreview'
import {inboxStories} from '../../marketing/inbox.mjs'
import {preparePair} from '../../marketing/pair.mjs'
import {ControlCenter,useControl} from './ControlCenter'
import {authorizeCopy,control} from '../../marketing/control.mjs'
import StoryStudio from './StoryStudio'
import {researchBrief} from '../../marketing/research.mjs'
import {createStoryId} from '../../marketing/story-id.mjs'
import React, {useEffect, useRef, useState} from 'react'
import EnglishReview from './EnglishReview'
import {Button} from '@/components/ui/button'
import {ideas} from '../../marketing/ideas.mjs'
import {channels,today,eligible,promote,research,review,packet,rewrite,checkMetrics} from '../../marketing/engine.mjs'

import {week,portable,restore,download,cloud} from '../../marketing/planner.mjs'
import {scenes,render} from '../../marketing/reel.mjs'

const box='rounded-2xl border bg-card text-card-foreground shadow-sm p-5 space-y-4'
const input='w-full rounded-lg border bg-background p-2 text-sm'
const fields='id,title,category,location,updated_at,status,created_at,expires_at,seed_tag'
const metrics=['visits','signups','posts','applications','hires']

export default function Desk({uid,supabase,sandbox=false,founder=false,section=null,navigate,onEngineStatus,Overview}){
  const storage=sandbox?sessionStorage:localStorage
  const key=(sandbox?'emvi:lab:v1:':'emvi:marketing:v1:')+uid
  const [state,set]=useState(()=>{
    try{return JSON.parse(storage.getItem(key))||{records:{}}}catch{return {records:{},paused:true,failed:true}}
  })
  const localPaused=!!state.paused
  const [revision,setRevision]=useState(null)
  const [day,date]=useState(today)
  const [selected,select]=useState('o01')
  const [filter,filterBy]=useState('All')
  const [notice,say]=useState('')
  const [sample,show]=useState(null)
  const [busy,wait]=useState(false)
  const controller=useRef(null)
  const controls=useControl(supabase,controller)
  const policy=controls.policy
  const paused=localPaused||!policy||policy.paused
  const [inbox,setInbox]=useState([])
  const [inboxMessage,note]=useState('Checking for new pairs…')
  const [reload,refresh]=useState(0)
  const [leadSummary,setLeadSummary]=useState(null)
  const [communicationSummary,setCommunicationSummary]=useState(null)
  const [leadReload,refreshLeads]=useState(0)
  const separated=founder&&!!section
  const showSection=(...names)=>!separated||names.includes(section)
  const leadAllowed=founder&&!paused&&policy?.permissions.includes('review')&&policy.permissions.includes('research')
  const reviewAllowed=founder&&!paused&&policy?.permissions.includes('review')
  useEffect(()=>{
    onEngineStatus?.(!policy?'locked':policy.paused?'stopped':localPaused?'local':'review')
  },[policy,localPaused,onEngineStatus])
  useEffect(()=>{
    if(separated)document.querySelectorAll('.fd-desk [hidden] audio').forEach(a=>a.pause())
  },[section,separated])
  const ready=!!policy&&founder
  useEffect(()=>{
    if(!ready){setInbox([]);return}
    const request=new AbortController()
    async function read(){
      note('Checking for new pairs…')
      try{
        const {data,error}=await supabase.rpc('marketing_daily_inbox',{}).abortSignal(
          AbortSignal.any([request.signal,AbortSignal.timeout(8000)]))
        if(error)throw error
        if(request.signal.aborted)return
        const drafts=inboxStories(data)
        setInbox(drafts)
        note(drafts.length?'':'No pairs saved yet.')
      }catch{
        if(!request.signal.aborted){setInbox([]);note('Inbox unavailable. Try again.')}
      }
    }
    read()
    return ()=>request.abort()
  },[ready,supabase,reload,day])
  const records=Object.fromEntries(Object.entries(state.records).map(([id,x])=>
    [id,x.receipt&&x.epoch===policy?.epoch&&Date.parse(x.approved)>Date.now()-86400000
      ?x:{...x,approved:null,receipt:null}]))
  async function guard(capability,signal){
    if(paused||!policy.permissions.includes(capability)) throw Error('Enable '+capability+' in Founder controls first.')
    await control(supabase,'check',{expected:policy.epoch,capability},signal)
  }
  useEffect(()=>{
    const timer=setInterval(()=>date(today()),60000)
    return ()=>{clearInterval(timer);controller.current?.abort()}
  },[])
  useEffect(()=>{
    if(!policy?.active)return
    set(current=>{
      const expired=Object.entries(current.records).filter(([id,x])=>x.receipt&&
        (x.epoch!==policy.epoch||!policy.active.includes(id)))
      if(!expired.length)return current
      const next={...current.records}
      for(const [id,x] of expired)next[id]={...x,approved:null,receipt:null}
      return {...current,records:next}
    })
  },[policy])
  const plan=week(day,records)
  const picks=plan[0].items
  const jobs=(sample?.local||[]).filter(j=>eligible(j))
  const stories=state.stories||[]
  const originals=[...inbox,...stories,...ideas]
  const list=[...originals,...jobs.map(j=>({id:'j'+j.id,topic:'Listing promotion',owner:false}))]
  const job=jobs.find(j=>'j'+j.id===selected)
  const item=originals.find(x=>x.id===selected)||(job?promote(job):ideas[0])
  const r=records[item.id]||{en:item.en,vi:item.vi,platform:'facebook',version:job?.updated_at}
  const totals=Object.values(records).reduce((sum,x)=>{
    for(const k of metrics) sum[k]=(sum[k]||0)+(x.metrics?.[k]||0)
    return sum
  },{})
  function save(next){
    try{
      if(state.failed) throw Error()
      storage.setItem(key,JSON.stringify(next))
      set(next)
      return true
    }catch{say('Browser storage unavailable. Changes could not be saved.')}
  }
  function update(change){
    say('')
    save({...state,records:{...records,[item.id]:{...r,approved:null,checked:false,...change}}})
  }
  function importDrafts(data){
    const result=restore(data,records)
    if(save({...state,records:result.records}))
      say('Added '+result.added+' drafts. Kept '+result.skipped+' existing local versions. Imported copy needs review.')
  }
  const pair=state.pair?.day===day?state.pair.ids.map(id=>stories.find(s=>s.id===id)).filter(Boolean):[]
  function prepare(ai){
    run(async signal=>{
      const queue=await preparePair(day,stories,ai?(window.LanguageModel||{}):null,signal,guard)
      if(day!==today())throw Error('The Pacific date changed. Refresh before preparing drafts.')
      signal.throwIfAborted()
      const additions=queue.filter(x=>!stories.includes(x))
      if(save({...state,stories:[...additions,...stories],pair:{day,ids:queue.map(x=>x.id)}})){
        openEditor(queue[0].id)
        say('Daily pair ready. '+additions.length+' new drafts. Existing edits are preserved.')
      }
    })
  }
  function addStory(draft){
    const previous=stories.find(x=>x.en===draft.en&&x.vi===draft.vi&&x.owner===draft.owner)
    if(previous){
      openEditor(previous.id)
      say('Opened the existing story. Your edits and original source snapshot are unchanged.')
      return
    }
    const story={...draft,id:createStoryId(draft.owner)}
    if(save({...state,stories:[story,...stories]})){
      openEditor(story.id)
      say('New bilingual draft ready for review below. Saved in this browser only.')
    }
  }
  function choose(id){select(id);say('')}
  async function run(fn,capability){
    wait(true);say('')
    const c=controller.current=new AbortController()
    try{if(capability)await guard(capability,c.signal);c.signal.throwIfAborted();await fn(c.signal)}catch(e){if(!c.signal.aborted)say(e.message||'Operation failed. Please retry.')}
    finally{wait(false)}
  }
  async function verify(signal,approve=false){
    let fresh
    if(job){
      const {data,error}=await supabase.from('jobs').select(fields).eq('id',job.id).abortSignal(signal).single()
      if(error||!data) throw Error('Cannot confirm listing. Refresh the sample.')
      fresh=data
    }
    signal.throwIfAborted()
    const checked=review(item,r,paused,fresh)
    const result=await authorizeCopy(supabase,policy?.epoch,item,checked,signal,approve)
    if(approve)controls.request()
    return result
  }
  const shown=list.filter(x=>filter==='All'||(filter==='Stories'?!!x.evidence:filter==='Approved'?records[x.id]?.approved:filter==='Owners'?x.owner:filter==='Techs'?!x.owner&&!x.id.startsWith('j'):!records[x.id]?.approved))
  const lockReason=!policy?'Founder status unavailable. Check access in Founder controls.':paused?'Work is paused. Check the controls before resuming.':'This workspace requires the relevant founder permissions.'
  const lockedPanel=(title)=><div className="fd-locked-panel"><h2>{title}</h2><p>{lockReason}</p><Button variant="outline" onClick={()=>navigate('controls')}>Open Founder controls</Button></div>
  function openEditor(id){
    filterBy('All');choose(id)
    if(separated){navigate('content');requestAnimationFrame(()=>document.getElementById('hq-editor')?.scrollIntoView({block:'start'}))}
    else document.getElementById('hq-editor')?.scrollIntoView({block:'center'})
  }
  return <div className={separated?'fd-desk space-y-5':'mx-auto max-w-6xl space-y-6'}>
    {separated&&section==='overview'&&Overview&&<Overview day={day} policy={policy} localPaused={localPaused} reportClient={supabase}
      leadSummary={leadAllowed&&leadSummary?.epoch===policy?.epoch?leadSummary:null}
      communicationSummary={leadAllowed&&communicationSummary?.epoch===policy?.epoch?communicationSummary:null}
      campaignTotals={Object.values(records).some(x=>x.metrics)?totals:null}
      inboxPending={ready&&(!inboxMessage||inboxMessage==='No pairs saved yet.')?inbox.filter(x=>!records[x.id]?.approved).length:null}
      approved={policy?.active?.length??null} navigate={navigate} onRefresh={()=>{controls.request();refresh(n=>n+1);refreshLeads(n=>n+1)}}/>}
    <div hidden={!showSection('controls')} className="space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>{!separated&&<><p className="text-primary font-semibold">EmviApp / San Jose pilot</p><h1 className="text-3xl font-semibold tracking-tight">Marketing HQ</h1></>}
      <p className="text-sm text-muted-foreground">{sandbox?'Sandbox · Saved in this tab':'Admin · Saved on this browser'} · Daily paid AI off · Publishing off</p></div>
      <Button className={!separated&&busy?"fixed right-4 top-4 z-50":""} variant={localPaused?'default':'outline'} onClick={()=>{controller.current?.abort();say('');save({...state,paused:!localPaused})}}>{localPaused?'Resume this browser':'Pause this browser'}</Button>
    </header>
    <ControlCenter practice={sandbox&&!founder} founder={founder} controls={controls} localStop={()=>{controller.current?.abort();save({...state,paused:true})}}/>
    {localPaused&&<p role="status">This browser is paused independently. Resume locally after checking founder controls.</p>}
    </div>
    <div hidden={!showSection('leads','communications')}>
      {leadAllowed?<Discovery key={"discovery"+policy.epoch} client={supabase} epoch={policy.epoch} daily={policy.permissions.includes("daily")}
        section={separated?section:null} navigate={navigate} onSummary={setLeadSummary} onCommunicationSummary={setCommunicationSummary} refreshToken={leadReload}/>:separated&&lockedPanel(section==='leads'?'Job discovery is locked':'Communications are locked')}
    </div>
    <div hidden={!showSection('studio')}>
      {reviewAllowed?<Studio key={'studio'+policy.epoch} client={supabase} epoch={policy.epoch}/>:separated&&lockedPanel('Sunshine Studios is locked')}
    </div>
    <div hidden={!showSection('voice')}>
      {reviewAllowed?<Audition key={policy.epoch} client={supabase} epoch={policy.epoch}/>:separated&&lockedPanel('Voice studio is locked')}
    </div>
    <div hidden={!showSection('inbox')}>
    {founder&&<section className={box}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Daily AI inbox</h2>
        <Button variant="outline" disabled={!ready||busy} onClick={()=>refresh(n=>n+1)}>Refresh inbox</Button>
      </div>
      <p className="text-sm">{!ready?'Locked':policy.paused?'Stopped':!['research','write','review','daily'].every(x=>policy.permissions.includes(x))?'Waiting for all four permissions':'Ready for the morning check'} · Private drafts only</p>
      <p className="text-sm text-muted-foreground">The morning task checks your permissions around 8 AM Pacific. Enable all four boxes and resume to allow research and writing. The last seven pairs stay here. Edits stay in this tab.</p>
      <p role="status">{inboxMessage}</p>
      {inbox.map(x=><button key={x.id} disabled={paused||busy} className="block w-full rounded-lg border p-3 text-left disabled:opacity-60" onClick={()=>openEditor(x.id)}>
        <strong>{x.day} · {x.owner?'Owner':'Technician'} · {x.topic}</strong>
        <span className="block">{records[x.id]?.approved?'Approved for test':'Needs review'}</span>
      </button>)}
    </section>}
    </div>
    {separated&&showSection('content','results')&&paused&&lockedPanel('Editing is paused')}
    <fieldset disabled={paused||busy} hidden={!showSection('content','results')} className="space-y-5 min-w-0">
      <div hidden={!showSection('content')} className="space-y-5">
      <section className={box}>
        <h2 className="text-lg font-semibold">Today’s bilingual drafts · {day} Pacific</h2>
        <p className="text-sm">One owner story and one technician story. Each uses a different hiring topic. Review both languages before approving.</p>
        <div className="flex flex-wrap gap-2">
          {pair.length===2?pair.map(x=><Button key={x.id} variant="outline" onClick={()=>openEditor(x.id)}>{x.owner?'Owner':'Tech'} · {x.topic} · {records[x.id]?.approved?'Approved':'Review'}</Button>):<>
            <Button onClick={()=>prepare(false)}>Prepare guided pair</Button>
            <Button variant="outline" onClick={()=>prepare(true)}>Prepare with on-device AI</Button>
          </>}
        </div>
        <p className="text-sm text-muted-foreground">Guided copy rotates through prepared examples. AI requires a compatible installed model. Matching stories reopen with previous edits. Nothing is scheduled.</p>
        <h2 className="font-semibold">Daily shortlist · {day} Pacific</h2>
        <div className="flex flex-wrap gap-2">{picks.map(x=><Button key={x.id} variant="secondary" onClick={()=>openEditor(x.id)}>{x.owner?'Owner':'Tech'} · {x.topic}</Button>)}
        {!picks.length&&'All originals reviewed.'}</div>
        <p className="text-sm text-muted-foreground">Rotates untested drafts first, then uses posts or applications per visit. Refreshes while this page is open.</p>
        <details><summary className="cursor-pointer font-medium">Next seven days · suggested drafts</summary>
          <p className="py-2 text-sm text-muted-foreground">Suggestions adjust with your reviews. Nothing is scheduled for publication.</p>
          {plan.map(({day,items})=><div key={day} className="flex flex-wrap items-center gap-2 border-t py-2">
            <time className="text-sm tabular-nums">{day}</time>
            {items.map(x=><Button key={x.id} variant="secondary" onClick={()=>openEditor(x.id)}>{x.owner?'Owner':'Tech'} · {x.topic}</Button>)}
            {!items.length&&'No remaining drafts'}
          </div>)}
        </details>
        <Button variant="outline" onClick={()=>run(async signal=>{
          const {data,error}=await supabase.from('jobs').select(fields).eq('status','active').is('seed_tag',null).order('created_at',{ascending:false}).limit(100).abortSignal(signal)
          signal.throwIfAborted()
          if(error) throw Error('Listing sample unavailable.')
          show({...research(data),briefs:researchBrief(data)})
        },'research')}>{sandbox?'Check sample hiring topics':'Check local hiring topics'}</Button>
        {sample&&<><p>{jobs.length} {sandbox?'fictional San Jose listings.':'Bay Area matches among up to 100 recent active listings.'} Title mentions · {sample.signals.map(([n,v])=>n+' '+v).join(' · ')||'None found'}</p>
        {jobs.map(j=><button className="block text-left text-primary underline" key={j.id} onClick={()=>choose(promote(j).id)}>Review {j.title} · {j.location}</button>)}</>}
      </section>
      <StoryStudio sandbox={sandbox} key={sample?.briefs[0].asOf||'national'} briefs={sample?.briefs||researchBrief([])} run={run} addStory={addStory}/>
      <div className="fd-editor-grid grid gap-5 md:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className={box}>
          <select aria-label="Filter drafts" className={input} value={filter} onChange={e=>filterBy(e.target.value)}>
            {['All','Stories','Owners','Techs','Pending','Approved'].map(x=><option key={x}>{x}</option>)}
          </select>
          <div className="max-h-52 overflow-auto md:max-h-[38rem]">{shown.map(x=><button key={x.id} aria-pressed={item.id===x.id} className={'block text-left w-full p-3 text-sm rounded-lg '+(item.id===x.id?'bg-primary text-primary-foreground':'hover:bg-muted')} onClick={()=>choose(x.id)}>
            {records[x.id]?.approved?'✓ ':''}{x.evidence?(x.owner?'Owner':'Tech'):x.id.slice(0,5)} · {x.topic}</button>)}{!shown.length&&'No drafts here yet.'}</div>
        </aside>
        <article id="hq-editor" className={box}>
          <div className="flex justify-between gap-2"><h2 className="text-xl font-semibold">{item.topic}</h2><span>{r.approved?'Approved':'Draft'}</span></div>
          {item.evidence&&<div className="rounded-xl bg-muted p-3 text-sm">
            <p>{item.method} · {item.owner?'Owner':'Tech'} · {item.evidence.asOf.slice(0,10)} {item.day?'Pacific':'UTC'}</p>
            <p>{item.evidence.sample?item.evidence.count+' of '+item.evidence.sample+' local titles mentioned this topic.':'No local sample.'} {item.evidence.fact}</p>
            <p>{item.shot}</p>
            <p>Illustrative scenario · {item.day?<a className="underline" href={item.evidence.url} target="_blank" rel="noreferrer">Check original source</a>:'Local only, excluded from backups'}</p>
          </div>}
          {founder&&item.day&&!paused&&policy.permissions.includes('review')&&
            <DraftPreview client={supabase} story={item.id} key={JSON.stringify([item.id,r.en,r.vi,policy.epoch])} copy={r} owner={item.owner}/>}
          {job&&!sandbox&&<a href={'/jobs/'+job.id} target="_blank" rel="noreferrer" className="underline">{job.title} · {job.location}</a>}
          <label className="block">Channel<select className={input} value={r.platform} onChange={e=>update({platform:e.target.value,permission:false})}>{channels.map(x=><option key={x}>{x}</option>)}</select></label>
          {['vi','en'].map(lang=><label className="block" key={lang}>{lang==='vi'?'Tiếng Việt':'English'}
            <textarea lang={lang} rows={4} maxLength={500} className={input} value={r[lang]} onChange={e=>update({[lang]:e.target.value,permission:false})}/></label>)}
          {!job&&!item.evidence&&<Button variant="outline" onClick={()=>run(async signal=>{
            const copy=await rewrite(item,window.LanguageModel,signal)
            signal.throwIfAborted();update(copy)
          },'write')}>Rewrite with on-device AI</Button>}
          {!sandbox&&<details><summary className="cursor-pointer font-medium">Caption, tracked links & vertical video script</summary>
            <p className="my-3 text-sm">Film twice, one language per cut. Open on a clean nail station with the first sentence on screen. Read the rest over a screen recording of {item.owner?'Post a job':'Find jobs'}. End with the call to action below. Use cleared footage and hide personal details.</p>
            <pre className="whitespace-pre-wrap break-all text-sm bg-muted rounded-lg p-4">{packet(item,r)}</pre>
          </details>}
          {job&&<label className="block"><input type="checkbox" checked={!!r.permission} onChange={e=>update({permission:e.target.checked,version:job.updated_at})}/> I verified current owner permission for this copy and channel.</label>}
          <label className="block"><input type="checkbox" checked={!!r.checked} onChange={e=>update({checked:e.target.checked})}/> I verified both languages, facts and privacy.</label>
          <div className="flex flex-wrap gap-2">
            <Button disabled={!r.checked||!!job&&!r.permission||!!r.approved} onClick={()=>run(async signal=>update(await verify(signal,true)))}>{founder?'Approve test draft':sandbox?'Simulate approval':'Approve draft'}</Button>
            {r.approved&&<Button variant="destructive" onClick={()=>run(async signal=>{
              await control(supabase,'revoke',{creative_id:item.id},signal)
              update({receipt:null})
              controls.request()
            })}>Revoke approval</Button>}
            {!sandbox&&<Button variant="outline" disabled={!r.approved} onClick={()=>run(async signal=>{await verify(signal);await navigator.clipboard.writeText(packet(item,r));say('Copied both captions. Nothing published.')})}>Copy approved pair</Button>}
            <Button variant="ghost" onClick={()=>update({en:item.en,vi:item.vi,permission:false})}>Reset copy</Button>
          </div>
          {!sandbox&&!job&&<div className="space-y-2 border-t pt-4">
            <h3 className="font-medium">Vertical video · 720 × 1280</h3>
            <p className="text-sm text-muted-foreground">Approve both captions first. Keep this tab visible while the silent text video records in real time. Pause to cancel.</p>
            <div className="flex flex-wrap gap-2">{['vi','en'].map(lang=><Button variant="outline" key={lang} disabled={!r.approved} onClick={()=>run(async signal=>{
              await verify(signal)
              await guard('render',signal)
              const blob=await render(scenes(item,r,lang),signal)
              signal.throwIfAborted()
              await verify(signal)
              download(blob,'emvi-'+item.id+'-'+lang+(blob.type.startsWith('video/mp4')?'.mp4':'.webm'))
              say('Video rendered locally. Review the download before sharing.')
            })}>{lang==='vi'?'Export Tiếng Việt':'Export English'}</Button>)}</div>
          </div>}
          {!sandbox&&!job&&<EnglishReview key={item.id+'-'+r.platform+'-'+r.approved} item={item} record={r} run={run} verify={verify} say={say}/>}
        </article>
      </div>
      </div>
      <div hidden={!showSection('results')} className="space-y-5">
      <section className={box}>
        <h2 className="font-semibold">Campaign results · manual totals</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">{metrics.map(k=><div className="rounded-xl bg-muted p-3" key={k}><strong className="block text-2xl">{totals[k]??'—'}</strong>{k}</div>)}</div>
        {separated&&<label className="block">Campaign<select aria-label="Campaign to update" className={input} value={item.id} onChange={e=>choose(e.target.value)}>{list.map(x=><option key={x.id} value={x.id}>{x.topic}</option>)}</select></label>}
        <p>Update lifetime counts for {item.topic} across channels. Use confirmed outcomes only.</p>
        <form key={item.id+JSON.stringify(r.metrics)} className="flex flex-wrap gap-3 items-end" onSubmit={e=>{
          e.preventDefault()
          const data=new FormData(e.currentTarget)
          try{const m=checkMetrics(Object.fromEntries(metrics.map(k=>[k,Number(data.get(k))])))
            save({...state,records:{...records,[item.id]:{...r,metrics:m}}})
          }catch(err){say(err.message)}
        }}>{metrics.map(k=><label className="w-28" key={k}>{k}<input className={input} type="number" min="0" name={k} required defaultValue={r.metrics?.[k]??0}/></label>)}<Button>Save counts</Button></form>
      </section>
      {!sandbox&&<section className={box}>
        <h2 className="font-semibold">Move drafts between devices</h2>
        <p className="text-sm">Transfer edited originals and counts only. Imports keep existing local versions. Customer listings, permissions and approvals are excluded. Approval receipts expire after 24 hours. Keep files private.</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={()=>run(async()=>{
            download(new Blob([JSON.stringify(portable(records))],{type:'application/json'}),'emvi-'+day+'.json')
          },'backup')}>Download backup</Button>
          <label className="text-sm">Import backup<input className="block max-w-full" type="file" accept=".json" onChange={e=>{
            const file=e.target.files?.[0]
            e.target.value=''
            if(file)run(async signal=>{
              if(file.size>200000)throw Error('File too large.')
              const parsed=JSON.parse(await file.text())
              signal.throwIfAborted()
              importDrafts(parsed)
            },'backup')
          }}/></label>
        </div>
        <p className="text-sm text-muted-foreground">Optional admin cloud backup requires database setup. Saving replaces the loaded snapshot with this device’s originals and counts.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={()=>run(async signal=>{
            const data=await cloud(supabase,uid,signal)
            if(!data){setRevision(null);say('No cloud backup found.');return}
            importDrafts(data.snapshot)
            setRevision(data.revision)
          },'backup')}>Load missing drafts</Button>
          <Button variant="outline" onClick={()=>run(async signal=>{
            const snapshot=portable(records)
            if(!snapshot.drafts.length)throw Error('Edit an original before saving.')
            if(revision&&!window.confirm('Replace the previously loaded cloud backup with your local originals?'))return
            const data=await cloud(supabase,uid,signal,snapshot,revision)
            setRevision(data.revision)
            say('Cloud backup saved.')
          },'backup')}>{revision?'Replace backup':'Create cloud backup'}</Button>
        </div>
      </section>}
      </div>
    </fieldset>
    {(busy||notice)&&<p role="status" className="sticky bottom-4 rounded-xl border bg-card p-3 text-card-foreground shadow-sm">{busy?'Working…':notice}</p>}
  </div>
}

