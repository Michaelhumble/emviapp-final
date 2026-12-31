import React,{useEffect,useState} from 'react'
import {invitation,schedules} from './owner-flow.mjs'

export default function InviteDesk({client,epoch,rows,onChange}){
  const [items,set]=useState({}),[link,show]=useState(''),[msg,say]=useState(''),[busy,wait]=useState(false)
  const [selected,choose]=useState(''),[checked,verify]=useState(false)
  const button='rounded-xl min-h-11 border px-4 py-2 font-medium disabled:opacity-50'
  async function run(action='list',id=null){
    if(busy)return
    wait(true);say('');show('')
    try{
      const {data,error}=await client.invites(epoch,id,action,checked)
      if(error||!data?.items)throw Error()
      set(data.items)
      if(action!=='list')onChange()
      if(data.token)show(invitation(location.origin,data.token))
      choose('');verify(false)
    }catch{say('Could not confirm. Refresh before retrying.')}finally{wait(false)}
  }
  useEffect(()=>{void run()},[epoch,rows])
  const saved=rows.filter(r=>r.decision==='saved'&&(!items[r.id]||['waiting','revoked','expired'].includes(items[r.id].stage)))
  return <details className="rounded-xl border p-4">
    <summary className="cursor-pointer font-semibold">Owner invitations · Free listing preview</summary>
    <p className="my-3 text-sm">Private test only. Save a lead first. For callbacks, retain the original verified phone thread privately. Use a verified business channel and a trusted preview tester. Links expire within 72 hours or when the lead expires. Creating a new one replaces the previous link. No automatic outreach.</p>
    <a className="inline-block min-h-11 underline" href="/owner.html?demo=1" target="_blank" rel="noopener noreferrer">Try the phone demo ↗</a>
    <select className="block min-h-12 w-full rounded-lg border bg-background p-2" aria-label="Saved lead" value={selected} disabled={busy} onChange={e=>{choose(e.target.value);verify(false);show('');say('')}}>
      <option value="">Choose a saved lead</option>
      {saved.map(r=><option key={r.id} value={r.id}>{r.business} · {r.city}</option>)}
    </select>
    {selected&&<><label className="my-3 flex gap-3"><input type="checkbox" className="size-6 shrink-0" checked={checked} onChange={e=>verify(e.target.checked)}/>I checked the salon and the intended recipient’s authority to hire.</label>
    <button className={button} disabled={busy||!checked} onClick={()=>run('issue',selected)}>Create private test link</button></>}
    {link&&<div className="my-3 space-y-2"><input className="w-full rounded-lg border p-3" value={link} readOnly aria-label="One-time invitation" onFocus={e=>e.target.select()}/>
      <button className={button} onClick={async()=>{try{await navigator.clipboard.writeText(link);say('Copied. Nothing sent.')}catch{say('Select the link above to copy.')}}}>Copy link</button></div>}
    <p role="status" className="my-2 text-sm">{busy?'Checking…':msg}</p>
    {Object.entries(items).map(([id,item])=>{
      const listing=item.listing
      return <article className="my-3 rounded-xl border bg-background p-4 [overflow-wrap:anywhere]" key={id}>
        <b>{listing?.business||rows.find(r=>r.id===id)?.business||'Archived invitation'}</b>
        <p className="my-2 text-sm">{item.stage==='active'?'Active · private only · $0':item.stage}
          {['active','waiting'].includes(item.stage)&&' · Until '+new Date(item.until).toLocaleString()}</p>
        {listing&&<div className="mb-3 space-y-1"><p>{listing.role} · {listing.city}</p><p>{schedules[listing.schedule]?.[0]} {listing.pay}</p><p>{listing.note}</p></div>}
        {['waiting','active'].includes(item.stage)&&<button disabled={busy} className={button} onClick={()=>{if(window.confirm('End this private preview or invitation?'))void run('withdraw',id)}}>{listing?'Close preview':'Revoke link'}</button>}
      </article>
    })}
    <button className={button} disabled={busy} onClick={()=>run()}>Refresh responses</button>
  </details>
}
