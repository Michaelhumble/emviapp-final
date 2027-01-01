import React,{useState,useRef} from 'react'
import {phoneReviewLink,textPreview} from './phone-handoff.mjs'
const button='min-h-11 rounded-lg border px-3 text-sm disabled:opacity-50'
export default function PhoneHandoff({client,epoch,id}){
  const [verified,verify]=useState(false),[vi,locale]=useState(false),[record,setRecord]=useState(null),[link,setLink]=useState(''),[message,say]=useState(''),[busy,wait]=useState(false)
  const lock=useRef(false)
  async function run(operation){
    if(lock.current)return
    lock.current=true;wait(true);setLink('');say('')
    try{
      const {data,error}=await client.phoneHandoff(epoch,id,operation,verified)
      if(error||!data?.state)throw Error()
      setRecord(data)
      if(operation==='issue'&&data.token)setLink(phoneReviewLink(location.origin,data.token))
      verify(false)
    }catch{setRecord(null);say('Review-link service unavailable or paused. Nothing sent.')}
    finally{lock.current=false;wait(false)}
  }
  return <details className="space-y-2 rounded-xl border p-3">
    <summary className="cursor-pointer font-medium">Owner handoff · Review link</summary>
    <p className="text-sm">Private preview. Use your own phone for this test. This tool does not send SMS or publish listings.</p>
    <button className={button} disabled={busy} onClick={()=>run('read')}>Check link status</button>
    <p role="status" className="text-sm">{busy?'Checking…':message||(record?'Status: '+record.state:'')}</p>
    {['none','waiting','expired'].includes(record?.state)&&<>
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={verified} disabled={busy} onChange={e=>verify(e.target.checked)}/>I verified the intended recipient and will use this only for my private test.</label>
      <button className={button} disabled={busy||!verified} onClick={()=>run('issue')}>Prepare private review link</button>
      {record.state==='waiting'&&<button className={button} disabled={busy} onClick={()=>run('close')}>Revoke link</button>}
    </>}
    {link&&<>
      <button className={button} onClick={()=>locale(!vi)}>{vi?'English':'Tiếng Việt'}</button>
      <label className="block text-sm">SMS rehearsal · Nothing sent<textarea readOnly className="mt-1 w-full rounded-lg border bg-background p-2" value={textPreview(link,vi?'vi':'en')} rows={5}/></label>
      <a className="inline-flex min-h-11 items-center underline" href={link} target="_blank" rel="noopener noreferrer">Open prefilled review</a>
    </>}
    {record?.state==='confirmed'&&record.result&&<div className="text-sm"><b>Private owner confirmation</b><p>{record.result.role} · {record.result.city}</p><p>{record.result.schedule} · {record.result.pay||'Pay not supplied'}</p><p>{record.result.note}</p><p>Requires separate business verification before any publication.</p></div>}
  </details>
}
