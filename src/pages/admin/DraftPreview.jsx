import React,{useEffect,useState,useRef} from 'react'
import {Button} from '@/components/ui/button'
import {previewCards,englishVoice} from '../../marketing/preview.mjs'

// No remote TTS, no export. Stop playback on page hide, unmount or policy change.
export default function DraftPreview({copy,owner}){
  const [lang,setLang]=useState('en')
  const [index,select]=useState(0)
  const [voice,setVoice]=useState(null)
  const [playing,play]=useState(false)
  const [note,report]=useState('')
  const token=useRef(0), timer=useRef(), speaking=useRef(false)
  const cards=previewCards(copy[lang])
  const speech=window.speechSynthesis
  function cancel(){
    ++token.current
    clearTimeout(timer.current)
    if(speaking.current){speaking.current=false;speech?.cancel()}
  }
  function stop(){cancel();play(false)}
  useEffect(()=>{
    const voices=()=>setVoice(englishVoice(speech?.getVoices()??[]))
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
        stop();select(0);setLang(l);report('')
      }}>{l==='en'?'English':'Tiếng Việt'}</Button>)}
    </div>
    {cards.length>0?<div className="mt-4 flex flex-wrap items-center gap-5">
      <div className="relative mx-auto flex aspect-[9/16] w-full max-w-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-primary p-5 text-primary-foreground">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-background opacity-20"/>
        <div><strong className="text-lg">EmviApp</strong>
          <p className="mt-6 text-xs uppercase tracking-wider">{lang==='vi'?(owner?'Chủ tiệm nail':'Thợ nail'):(owner?'Salon owners':'Nail technicians')}</p></div>
        <p key={lang+index} lang={lang} className="break-words text-xl font-semibold leading-tight motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2">{cards[index]?.text}</p>
        <div><p className="mb-2 text-sm">emvi.app</p>
          <div className="flex gap-1">{cards.map((_,i)=><span key={i} className={'h-1 flex-1 rounded-full bg-background '+(i>index?'opacity-30':'')}/>)}</div></div>
      </div>
      <div className="flex min-w-0 flex-1 basis-48 flex-col gap-3">
        <p className="text-sm">{index+1} / {cards.length} · Preview only</p>
        {playing?<Button onClick={stop}>Stop preview</Button>:<>
          {lang==='en'&&voice&&<Button onClick={()=>start(true)}>Play English voice</Button>}
          <Button variant="outline" onClick={()=>start(false)}>Play captions</Button>
        </>}
        <p className="text-sm text-muted-foreground">{lang==='vi'?'Vietnamese narration is on hold. Captions only.':voice?'Uses a local device voice for timing. Final narration is separate.':'No local English voice detected. Captions only.'}</p>
        {note&&<p role="alert">{note}</p>}
      </div>
    </div>:<p>Shorten the caption or any long words to preview.</p>}
  </section>
}
