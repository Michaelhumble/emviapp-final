import React,{useEffect,useRef} from 'react'
import {mountFounderLab} from './lab.mjs'
import './lab.css'

// This component is only reachable after the existing founder MFA + server gate.
export default function FounderLab(){
  const root=useRef(null)
  useEffect(()=>mountFounderLab(root.current),[])
  return <section className="mx-auto max-w-6xl sunshine-founder-lab" ref={root} aria-label="Sunshine Test Center" />
}
