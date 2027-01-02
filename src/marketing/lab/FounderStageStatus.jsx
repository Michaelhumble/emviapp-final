import React,{useEffect,useRef} from 'react'
import {mountStageStatus} from './stage-status-panel.mjs'

// Render only within the existing authenticated Founder HQ. Parent controls
// drive this component's key, so a stop or new epoch destroys stale DOM at once.
export default function FounderStageStatus({client,epoch,allowed}){
  const root=useRef(null)
  useEffect(()=>mountStageStatus(root.current,{client,epoch,allowed}),[client,epoch,allowed])
  return <div ref={root}/>
}
