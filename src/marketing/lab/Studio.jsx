import React,{useEffect,useRef,useState} from 'react'

export default function Studio({client,epoch}){
  const [rows,setRows]=useState([])
  const [week,choose]=useState('')
  const [lang,language]=useState('vi')
  const [busy,setBusy]=useState(true)
  const [error,report]=useState('')
  const seq=useRef(0)
  const current=rows.find(r=>r.week===week)||rows[0]
  async function load(chosen=null,decision=null){
    const id=++seq.current
    setBusy(true)
    report('')
    try{
      const {data,error}=await client.screenplays(epoch,chosen,decision)
      if(id!==seq.current)return
      if(error||!Array.isArray(data))throw Error()
      setRows(data)
    }catch{
      if(id===seq.current){
        setRows([])
        report('Studio unavailable. Refresh founder controls to check access before trying again.')
      }
    }finally{if(id===seq.current)setBusy(false)}
  }
  useEffect(()=>{load();return ()=>{seq.current++}},[client,epoch])
  const button='rounded-lg border px-3 py-2 disabled:opacity-60 aria-pressed:bg-primary aria-pressed:text-primary-foreground'
  return <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-semibold">Sunshine Studios</h2>
      <button className={button} disabled={busy} onClick={()=>load()}>Refresh scripts</button>
    </div>
    <p className="text-sm text-muted-foreground">Private fiction · Feedback only · Nothing gets filmed or posted here</p>
    {error&&<p role="alert">{error}</p>}
    {!current&&!error&&<p role="status">{busy?'Loading…':'No scripts yet.'}</p>}
    {current&&<>
      {rows.length>1&&<select className="w-full rounded border bg-card p-2" aria-label="Script week" value={current.week} onChange={e=>choose(e.target.value)}>
        {rows.map(r=><option key={r.week} value={r.week}>{r.week} · {r.script.title}</option>)}
      </select>}
      <h3 className="font-semibold">{current.script.title}</h3>
      <p>{current.script.hook}</p>
      <details key={current.week}>
        <summary className="cursor-pointer font-medium">Read the scene</summary>
        <div className="my-3 flex gap-2">{['vi','en'].map(l=><button key={l} className={button} aria-pressed={l===lang} onClick={()=>language(l)}>{l==='vi'?'Tiếng Việt':'English'}</button>)}</div>
        {current.script.beats.map((beat,i)=><div className="space-y-2 border-t py-3" key={i}>
          <p className="text-sm text-muted-foreground">{beat.shot}</p>
          <p lang={lang} className="whitespace-pre-line">{beat[lang]}</p>
        </div>)}
        <details><summary className="cursor-pointer">Direction and continuity</summary><p>{current.script.director}</p><p>{current.script.memory}</p></details>
      </details>
      <div className="flex flex-wrap items-center gap-2">
        {['Keep','Rewrite','Pass'].map(v=><button className={button} disabled={busy} aria-pressed={current.verdict===v} key={v} onClick={()=>load(current.week,current.verdict===v?'Review':v)}>{v}</button>)}
        <span role="status">{busy?'Saving…':current.verdict==='Review'?'Awaiting feedback':'Saved · '+current.verdict}</span>
      </div>
    </>}
  </section>
}
