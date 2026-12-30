import React,{useEffect,useState,useRef} from 'react'
import {Button} from '@/components/ui/button'
import {previewCards,englishVoice,vietnameseVoices,matchingAudio} from '../../marketing/preview.mjs'

// No remote TTS, no export. Stop playback on page hide, unmount or policy change.
export default function DraftPreview({copy,owner,client,story}){
  const [lang,setLang]=useState('vi')
  const [index,select]=useState(0)
  const [voices,setVoices]=useState([])
  const [sample,setSample]=useState(null)
  const [selected,pick]=useState('')
  const [captions,show]=useState(false)
  const context=useRef(null)
  const options=vietnameseVoices(voices)
  const voice=lang==='en'?englishVoice(voices):options.find(v=>v.voiceURI===selected)??options[0]
  const [playing,play]=useState(false)
  const [note,report]=useState('')
  const token=useRef(0), timer=useRef(), speaking=useRef(false)
  const cards=previewCards(copy[lang])
  const speech=window.speechSynthesis
  function cancel(){
    ++token.current
    clearTimeout(timer.current)
    if(context.current){
      context.current.close().catch(()=>{})
      context.current=null
    }
    if(speaking.current){speaking.current=false;speech?.cancel()}
  }
  function stop(){cancel();play(false)}
  useEffect(()=>{
    const voices=()=>setVoices(speech?.getVoices()??[])
    const hide=()=>{if(document.hidden)stop()}
    voices()
    speech?.addEventListener?.('voiceschanged',voices)
    document.addEventListener('visibilitychange',hide)
    return ()=>{
      cancel()
      speech?.removeEventListener?.('voiceschanged',voices)
      document.removeEventListener('visibilitychange',hide)
    }
  },[])
  useEffect(()=>{
    if(lang!=='vi')return
    const c=new AbortController()
    async function load(){
      try{
        const {data,error}=await client.rpc('marketing_vi_sample',{story}).abortSignal(
          AbortSignal.any([c.signal,AbortSignal.timeout(8000)]))
        if(!c.signal.aborted&&!error)setSample(matchingAudio(data,copy.vi))
      }catch{if(!c.signal.aborted)report('Recording unavailable. Try a device voice.')}
    }
    load()
    return ()=>c.abort()
  },[lang,client,story,copy.vi])
  async function recorded(){
    cancel()
    const run=token.current
    select(0);play(true);report('')
    try{
      const ctx=context.current=new AudioContext()
      await ctx.resume()
      const buffer=await ctx.decodeAudioData(Uint8Array.from(atob(sample),x=>x.charCodeAt(0)).buffer)
      if(run!==token.current)return
      const source=ctx.createBufferSource()
      source.buffer=buffer;source.connect(ctx.destination)
      source.onended=()=>{if(run===token.current)stop()}
      const total=cards.reduce((n,x)=>n+x.ms,0)
      function advance(n){
        if(run!==token.current||n>=cards.length)return
        select(n)
        timer.current=setTimeout(()=>advance(n+1),buffer.duration*1000*cards[n].ms/total)
      }
      source.start();advance(0)
    }catch{
      if(run===token.current){stop();report('Recording unavailable. Try a device voice.')}
    }
  }
  function start(audio){
    cancel()
    const run=token.current
    play(true);report('')
    function next(n){
      if(run!==token.current)return
      clearTimeout(timer.current)
      if(n===cards.length){stop();return}
      select(n)
      const card=cards[n]
      if(!audio){timer.current=setTimeout(()=>next(n+1),card.ms);return}
      const failed=()=>{
        if(run!==token.current)return
        stop();report('Voice unavailable. Choose Play captions.')
      }
      try{
        const line=new SpeechSynthesisUtterance(card.text)
        line.voice=voice;line.lang=voice.lang;line.rate=1.06
        line.onend=()=>{if(run===token.current){speaking.current=false;next(n+1)}}
        line.onerror=failed
        speaking.current=true
        timer.current=setTimeout(failed,15000)
        speech.speak(line)
      }catch{failed()}
    }
    next(0)
  }
  return <section className="rounded-xl border p-4">
    <h3 className="font-semibold">Private reel preview</h3>
    <div className="mt-3 flex flex-wrap gap-2">
      {['en','vi'].map(l=><Button key={l} variant={l===lang?'default':'outline'} onClick={()=>{
        stop();select(0);setLang(l);show(l==='en');report('')
      }}>{l==='en'?'English':'Tiếng Việt'}</Button>)}
    </div>
    {cards.length>0?<div className="mt-4 flex flex-wrap items-center gap-5">
      <div className="relative mx-auto flex aspect-[9/16] w-full max-w-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-primary p-5 text-primary-foreground">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-background opacity-20"/>
        <div><strong className="text-lg">EmviApp</strong>
          <p className="mt-6 text-xs uppercase tracking-wider">{lang==='vi'?(owner?'Chủ tiệm nail':'Thợ nail'):(owner?'Salon owners':'Nail technicians')}</p></div>
        {!captions?<div className="flex items-center justify-center gap-2" aria-hidden="true">
          {[22,48,70,32,58,86,46,65,30,18].map((h,n)=><span key={n} className={'w-2 rounded-full bg-background '+(playing?'motion-safe:animate-pulse':'')} style={{height:h,animationDelay:n*90+'ms'}}/>)}
        </div>:<p key={lang+index} lang={lang} className="break-words text-xl font-semibold leading-tight motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2">{cards[index]?.text}</p>}
        <div><p className="mb-2 text-sm">emvi.app</p>
          <div className="flex gap-1">{cards.map((_,i)=><span key={i} className={'h-1 flex-1 rounded-full bg-background '+(i>index?'opacity-30':'')}/>)}</div></div>
      </div>
      <div className="flex min-w-0 flex-1 basis-48 flex-col gap-3">
        <p className="text-sm">{index+1} / {cards.length} · Preview only</p>
        <label><input type="checkbox" checked={captions} onChange={e=>show(e.target.checked)}/> {lang==='vi'?'Hiện phụ đề':'Show captions'}</label>
        {playing?<Button onClick={stop}>{lang==='vi'?'Dừng':'Stop preview'}</Button>:<>
          {lang==='vi'&&sample&&<Button onClick={recorded}>Nghe giọng thử</Button>}
          {lang==='vi'&&options.length>1&&<select aria-label="Giọng đọc trên máy" className="w-full rounded-lg border bg-background p-2" value={voice?.voiceURI} onChange={e=>pick(e.target.value)}>
            {options.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
          </select>}
          {voice&&<Button variant={lang==='vi'&&sample?'outline':'default'} onClick={()=>start(true)}>{lang==='vi'?'Nghe giọng trên máy':'Play English voice'}</Button>}
          <Button variant="outline" onClick={()=>{show(true);start(false)}}>{lang==='vi'?'Chỉ xem phụ đề':'Play captions'}</Button>
        </>}
        <p className="text-sm text-muted-foreground">{lang==='vi'?
          (sample?'Bản thu thử · Phụ đề tùy chọn.':voice?'Giọng đọc có sẵn trên máy.':'Chưa có bản thu hoặc giọng tiếng Việt trên máy.'):
          voice?'Uses a local device voice for timing. Final narration is separate.':'No local English voice detected. Captions only.'}</p>
        {note&&<p role="alert">{note}</p>}
      </div>
    </div>:<p>Shorten the caption or any long words to preview.</p>}
  </section>
}
