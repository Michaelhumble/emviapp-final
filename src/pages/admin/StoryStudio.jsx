import React,{useState} from 'react'
import {Button} from '@/components/ui/button'
import {recommend,topics,writeStory} from '../../marketing/research.mjs'

export default function StoryStudio({briefs,run,addStory,sandbox=false}){
  const [key,choose]=useState(briefs[0].key)
  const [owner,target]=useState(true)
  const brief=briefs.find(b=>b.key===key)
  const topic=topics.find(t=>t.key===key)
  function generate(ai){
    run(async signal=>{
      const story=await writeStory(brief,owner,ai?(window.LanguageModel||{}):null,signal)
      signal.throwIfAborted()
      addStory(story)
    },'write')
  }
  return <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
    <h2 className="font-semibold">Research & storytelling</h2>
    <p className="text-sm text-muted-foreground">{sandbox?'Use “Check sample hiring topics” above to refresh. Counts come from fictional listings and do not represent local demand.':'Use “Check local hiring topics” above to refresh. Title mentions cover eligible Bay Area nail listings from the last 30 days within the sample. They don’t establish a trend.'}</p>
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {briefs.map(b=><button key={b.key} aria-pressed={key===b.key} onClick={()=>choose(b.key)}
        className={'rounded-xl border p-3 text-left '+(key===b.key?'border-primary bg-muted':'')}>
        <strong className="block">{topics.find(t=>t.key===b.key).title}</strong>
        <span className="text-sm">{b.sample?b.count+' of '+b.sample+' titles':'National background only'}</span>
      </button>)}
    </div>
    <p>{topic.fact} <a className="text-primary underline" href={topic.url} target="_blank" rel="noreferrer">{topic.source} · U.S. source</a></p>
    <p className="text-sm">Suggested shot · {topic.shot}</p>
    <div className="flex flex-wrap gap-2">
      <select className="rounded-lg border bg-background p-2" aria-label="Story audience" value={owner?'owner':'tech'} onChange={e=>target(e.target.value==='owner')}>
        <option value="owner">Salon owners</option><option value="tech">Nail technicians</option>
      </select>
      <Button onClick={()=>generate(false)}>Create guided draft</Button>
      <Button variant="outline" onClick={()=>run(async signal=>choose(await recommend(briefs,window.LanguageModel,signal)),'research')}>Ask AI to pick a topic</Button>
      <Button variant="outline" onClick={()=>generate(true)}>Write with on-device AI</Button>
    </div>
    <p className="text-xs text-muted-foreground">Guided drafts use prepared examples. AI requires an installed browser model. Only topic names, counts and editorial guidance go to the model. Check both languages before approval.</p>
  </section>
}

