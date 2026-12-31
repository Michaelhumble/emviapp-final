import React,{useEffect,useRef,useState} from 'react'
import {voices,greeting} from '../audition.mjs'
import {Button} from '@/components/ui/button'

function CurrentVoice({client,epoch}){
  const [voice,setVoice]=useState(null)
  useEffect(()=>{
    let disposed=false,url
    async function load(){
      try{
        const {data,error}=await client.currentVoice(epoch)
        if(disposed)return
        if(error||!data?.clip)throw Error()
        const bytes=Uint8Array.from(atob(data.clip),c=>c.charCodeAt(0))
        url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
        setVoice({url,label:data.label,spoken:data.spoken})
      }catch{
        if(!disposed)setVoice({error:true})
      }
    }
    load()
    return ()=>{disposed=true;if(url)URL.revokeObjectURL(url)}
  },[client,epoch])
  if(!voice?.url)return <p role="status">{voice?.error?'Current voice unavailable.':'Loading current voice…'}</p>
  return <div className="space-y-3">
    <h3 className="font-semibold">{voice.label} · Current Vietnamese voice</h3>
    <p lang="vi">{voice.spoken}</p>
    <audio controls aria-label="Current Sunshine greeting" className="w-full" src={voice.url}/>
    <a className="text-primary underline" href={voice.url} download="Sunshine-Vietnamese.mp3">Download greeting</a>
    <p className="text-sm text-muted-foreground">Approved AI recording for private review. New scripts need a separate recording.</p>
  </div>
}

export default function Audition({client,epoch}){
  const [clips,set]=useState({})
  const [errors,report]=useState({})
  const [busy,wait]=useState(true)
  const [blocked,block]=useState('')
  const active=useRef(null)
  async function run(action){
    if(active.current||blocked)return
    if(action==='generate'&&!window.confirm('Generate the missing AI voice samples? Up to three short requests will be billed to your OpenAI API account.'))return
    const c=active.current=new AbortController()
    wait(true);report({})
    try{
      for(const voice of voices){
        if(clips[voice]||c.signal.aborted)continue
        try{
          const r=await client.audition(voice,epoch,action,c.signal)
          const data=await r.json()
          if(c.signal.aborted)return
          if(!r.ok){
            if(r.status===503||r.status===409){
              block(voice+' · '+(data.error||'Voice generation unavailable'))
              if(action==='listen')continue
              break
            }
            if(r.status!==404||action!=='listen')report(old=>({...old,[voice]:data.error||'Unavailable'}))
            if([401,403,502,503].includes(r.status))break
            continue
          }
          const bytes=Uint8Array.from(atob(data.clip),x=>x.charCodeAt(0))
          const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
          urls.current.push(url)
          set(old=>({...old,[voice]:url}))
        }catch{
          if(!c.signal.aborted)report(old=>({...old,[voice]:'Cannot reach the voice test. Refresh to check saved recordings.'}))
          break
        }
      }
    }finally{if(active.current===c){active.current=null;wait(false)}}
  }
  const urls=useRef([])
  useEffect(()=>{
    run('listen')
    return ()=>{
      active.current?.abort();active.current=null
      urls.current.forEach(x=>URL.revokeObjectURL(x));urls.current=[]
    }
  },[])
  return <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
    <h2 className="text-lg font-semibold">Sunshine · Vietnamese voice</h2>
    <CurrentVoice client={client} epoch={epoch}/>
    <details className="space-y-3">
    <summary className="cursor-pointer">Previous voice tests</summary>
    <p lang="vi">{greeting}</p>
    <p className="text-sm">Three AI voices · Same Northern Vietnamese direction · Private preview only</p>
    <div className="grid gap-3 md:grid-cols-3">
      {voices.map(name=><div key={name} className="min-w-0 space-y-2 rounded-xl border p-3">
        <strong className="capitalize">{name}</strong>
        {clips[name]?<><audio className="w-full" aria-label={name} controls src={clips[name]}/>
          <a className="text-primary underline" href={clips[name]} download={'Sunshine-'+name+'.mp3'}>Download MP3</a></>:
          <p role="status">{errors[name]||(busy?'Checking…':'No saved clip')}</p>}
      </div>)}
    </div>
    {blocked&&<p role="alert">{blocked}</p>}
    {voices.some(v=>!clips[v])&&<Button disabled={busy||!!blocked} onClick={()=>run('generate')}>Generate missing samples · Paid API</Button>}
    <p className="text-sm text-muted-foreground">One attempt per voice. Playback is free. Stopping blocks remaining requests. A call already sent may still be billed. No change to the daily workflow.</p>
    </details>
  </section>
}
