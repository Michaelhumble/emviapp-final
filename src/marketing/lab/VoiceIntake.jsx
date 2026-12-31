import React,{useEffect,useRef,useState} from 'react'
import {mountIntake} from './intake-ui.mjs'

export default function VoiceIntake({client,epoch}){
  const [open,toggle]=useState(false)
  const [issue,setIssue]=useState('')
  const host=useRef(null)
  useEffect(()=>{
    if(!open)return
    let live=true,dispose
    setIssue('Loading Voice 1…')
    client.intakeAudio(epoch).then(({data,error})=>{
      if(!live)return
      if(error||!Array.isArray(data)||data.length!==12)throw Error()
      dispose=mountIntake(host.current,data)
      setIssue('')
    }).catch(()=>{if(live)setIssue('Voice unavailable. Close and reopen after checking access.')})
    return ()=>{live=false;dispose?.()}
  },[open,client,epoch])
  return <div>
    <button type="button" aria-expanded={open} className="min-h-12 rounded-xl bg-violet-700 px-4 py-3 font-medium text-white"
      onClick={()=>toggle(!open)}>{open?'Close and clear rehearsal':'Try Sunshine · Voice 1 · EN / VI'}</button>
    {open&&<><p role="status">{issue}</p><div ref={host} className="mt-3"/></>}
  </div>
}
