import React,{useCallback,useEffect,useRef,useState} from 'react'
import {Button} from '@/components/ui/button'
import {control,permissions} from '../../marketing/control.mjs'

export function useControl(client,controller){
  const [policy,set]=useState(null)
  const [error,report]=useState('')
  const [changing,change]=useState(false)
  const seq=useRef(0)
  const writing=useRef(false)
  const epoch=useRef(null)
  const request=useCallback(async(op='status',capability,creative_id)=>{
    const mutation=op!=='status'
    if(writing.current&&op!=='pause')return
    const ticket=++seq.current
    if(mutation){
      writing.current=true
      change(true)
      controller.current?.abort()
      set(null)
    }
    try{
      const next=await control(client,op,{expected:epoch.current,capability:capability??null,creative_id:creative_id??null})
      if(ticket!==seq.current)return
      if(next.paused||next.epoch!==epoch.current) controller.current?.abort()
      epoch.current=next.epoch
      set(next)
      report('')
    }catch{
      if(ticket!==seq.current)return
      controller.current?.abort()
      set(null)
      report(op==='pause'?'Stop unconfirmed. Cancel any GitHub run directly and retry.':'Controls unavailable. Operations locked. Check founder access and database setup.')
    }finally{
      if(ticket===seq.current){writing.current=false;change(false)}
    }
  },[client,controller])
  useEffect(()=>{
    const refresh=()=>request()
    refresh()
    const timer=setInterval(refresh,12000)
    window.addEventListener('focus',refresh)
    return ()=>{seq.current++;clearInterval(timer);window.removeEventListener('focus',refresh)}
  },[request])
  return {policy,error,changing,request}
}

export function ControlCenter({controls,localStop,practice=false,founder=false}){
  const {policy,error,request,changing}=controls
  return <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-semibold">{practice?'Practice controls':'Founder controls'}</h2>
        <p role="status">{policy?(policy.paused?'Stopped':'Review mode'):changing?'Updating…':'Locked'} · Publishing off · Automatic paid generation off</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={changing} onClick={()=>request()}>Refresh</Button>
        {policy?.paused&&<Button disabled={changing} onClick={()=>{if(!founder||window.confirm('Resume permitted test work?'))request('resume')}}>Resume permitted work</Button>}
        {!founder&&<Button variant="destructive" onClick={()=>{localStop();request('pause')}}>Stop marketing</Button>}
      </div>
    </div>
    {error&&<p role="alert" className="text-destructive">{error}</p>}
    <p className="text-sm text-muted-foreground">{practice?'Only this simulation will stop.':'Stops new HQ actions and blocks the daily job at its next checkpoint. A stop or permission change invalidates earlier approvals. External apps and completed downloads are outside this control.'}</p>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(permissions).filter(([id])=>!(practice||founder)||(founder&&id==='daily')||['research','write','review'].includes(id)).map(([id,name])=>{
        const enabled=policy?.permissions.includes(id)??false
        return <label key={id} className="rounded-lg border p-3 text-sm">
          <input type="checkbox" checked={enabled} disabled={!policy||changing} onChange={()=>request(enabled?'disable':'enable',id)}/> {founder&&id==='daily'?'Daily AI drafts':name}
        </label>
      })}
    </div>
    {!!policy?.active?.length&&<details>
      <summary className="cursor-pointer font-medium">Active approvals · {policy.active.length}</summary>
      {policy.active.map(id=><div key={id} className="flex flex-wrap items-center justify-between gap-2 border-t py-2">
        <span className="break-all text-sm">{id}</span>
        <Button variant="outline" size="sm" onClick={()=>request('revoke',null,id)}>{practice?'Revoke in this tab':'Revoke on all devices'}</Button>
      </div>)}
    </details>}
    <details><summary className="cursor-pointer font-medium">Recent decisions · last 20</summary>
      {policy?.events.map(event=><div key={event.seq} className="flex flex-wrap justify-between gap-2 border-t py-2 text-sm">
        <time>{new Date(event.happened).toLocaleString()}</time>
        <span>{event.action} {event.subject}</span><strong>{event.outcome}</strong>
      </div>)}
    </details>
  </section>
}

