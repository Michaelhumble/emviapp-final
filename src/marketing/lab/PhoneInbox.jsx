import React,{useState} from 'react'
import {schedules} from './owner-flow.mjs'

export default function PhoneInbox({client,epoch}){
  const [items,set]=useState(null),[busy,wait]=useState(false),[error,fail]=useState(false)
  async function load(id=null,decision='list'){
    if(busy||decision==='discarded'&&!window.confirm('Erase this draft?'))return
    wait(true);fail(false)
    try{
      const r=await client.phoneInbox(epoch,id,decision)
      if(r.error||!Array.isArray(r.data))throw Error()
      set(r.data)
    }catch{set(null);fail(true)}finally{wait(false)}
  }
  const style='min-h-11 rounded-xl border px-3 text-sm disabled:opacity-50'
  return <details className="space-y-3 rounded-xl border bg-background p-4">
    <summary className="cursor-pointer font-medium">Sunshine · Phone job drafts</summary>
    <p className="text-sm">Private only. Verify hiring authority, pay and spelling before marking reviewed. No listing will go live.</p>
    <button className={style} disabled={busy} onClick={()=>load()}>{busy?'Loading…':'Refresh phone drafts'}</button>
    {error&&<p role="alert">Unavailable. Check founder access and refresh.</p>}
    {items?.length===0&&<p>No phone drafts yet.</p>}
    {items?.map(({id,submitted,receipt,draft:d,state})=><article key={id} className="space-y-2 rounded-xl border p-4 [overflow-wrap:anywhere]">
      <small>{new Date(submitted).toLocaleString()} · {state}</small>
      <h4 className="font-semibold">{d.salon} · {d.city}</h4>
      <p>{d.role} · {schedules[d.schedule].join(' / ')}</p>
      <p>{d.pay||'Pay not supplied'}</p><p>{d.note}</p>
      <small className="block">Retell reference · {receipt}</small>
      {state==='pending'&&<div className="flex gap-2">
        <button className={style} disabled={busy} onClick={()=>load(id,'reviewed')}>Mark reviewed</button>
        <button className={style} disabled={busy} onClick={()=>load(id,'discarded')}>Discard</button>
      </div>}
    </article>)}
  </details>
}
