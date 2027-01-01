import React,{useEffect,useState} from 'react'
import { Activity, ArrowUpRight, BarChart3, Globe2, Search, ShieldCheck, Wallet, CheckCircle2, CircleAlert, CalendarDays } from 'lucide-react'
import {readReportSnapshot,reportLabel,formatMoney,executivePriorities} from './report-metrics.mjs'

export function useFounderReports(client,epoch,allowed,revision){
  const [state,setState]=useState({epoch:null,status:'locked',snapshot:null})
  useEffect(()=>{
    if(!client||!epoch||!allowed){setState({epoch:null,status:'locked',snapshot:null});return}
    let mounted=true,attempt=0,controller=null
    async function refresh(){
      controller?.abort();controller=new AbortController();const signal=controller.signal,n=++attempt
      setState({epoch,status:'checking',snapshot:null})
      try{
        const {data,error}=await client.hqReports(epoch,signal)
        if(error)throw Error('Report unavailable')
        const snapshot=readReportSnapshot(data)
        if(data!==null&&!snapshot)throw Error('Invalid report')
        if(mounted&&n===attempt&&!signal.aborted)setState({epoch,status:snapshot?'ready':'empty',snapshot})
      }catch{if(mounted&&n===attempt&&!signal.aborted)setState({epoch,status:'unavailable',snapshot:null})}
    }
    refresh()
    const timer=setInterval(()=>{if(!document.hidden)refresh()},60000)
    const onFocus=()=>refresh()
    window.addEventListener('focus',onFocus)
    return ()=>{mounted=false;controller?.abort();clearInterval(timer);window.removeEventListener('focus',onFocus)}
  },[client,epoch,allowed,revision])
  if(!allowed||!epoch||state.epoch!==epoch)return {status:'locked',snapshot:null}
  return state
}
function Number({label,value,detail}){
  return <div className="fd-report-number"><strong>{value??'—'}</strong><span>{label}</span>{detail&&<small>{detail}</small>}</div>
}
function SourceBadge({report,day}){
  return <span className={'fd-report-status '+(report?.asOf===day?'reported':'missing')}>{reportLabel(report,day)}</span>
}
function SourceCard({title,icon:Icon,source,day,children}){
  return <section className="fd-source-card"><header><span className="fd-work-icon"><Icon size={19}/></span><div><h3>{title}</h3><SourceBadge report={source} day={day}/></div></header>{children}</section>
}
export function FounderReports({snapshot,status,day,navigate}){
  if(!snapshot)return <section className="fd-panel fd-report-empty"><h2>Business intelligence</h2><p role="status">{status==='checking'?'Checking verified reports…':status==='locked'?'Reports are locked. Check Founder controls.':status==='empty'?'No private report snapshot is available yet.':'The report connection is unavailable. Refresh overview to retry.'}</p></section>
  const {growth,website,seo,security,cost}=snapshot.reports
  const g=growth.numbers, w=website.numbers, s=seo.numbers, sec=security.numbers
  const priorities=executivePriorities(snapshot)
  return <section className="fd-intel">
    <div className="fd-panel fd-growth-panel">
      <div className="fd-panel-head"><div><h2><BarChart3 size={20}/> Growth & traction</h2><p>From your Growth Analyst’s latest aggregate report. Not a live production connection.</p></div><SourceBadge report={growth} day={day}/></div>
      <div className="fd-report-period"><CalendarDays size={14}/>{growth.from&&growth.to?growth.from+' – '+growth.to:'Reporting window unavailable'}</div>
      <div className="fd-growth-grid">
        <Number label="New account records" value={g.accounts}/>
        <Number label="Recently signed-in accounts" value={g.signed_in}/>
        <Number label="New unseeded job records" value={g.jobs}/>
        <Number label="Job applications" value={g.applications}/>
      </div>
      <p className="fd-report-note">Account records may include founder or test activity. They are not verified customers. Revenue and conversion remain unverified.</p>
      <div className="fd-report-marketing"><div className="fd-panel-head"><div><h3>Marketing activity</h3><p>Private queue snapshot from the same report. The activity reporting window may differ from the account window.</p></div></div><div className="fd-growth-grid">
        <Number label="Content candidates" value={g.candidates}/>
        <Number label="Passed internal review" value={g.approved}/>
        <Number label="Held for review" value={g.held}/>
        <Number label="Confirmed publications" value={g.published}/>
      </div>{g.blocked!==null&&<p className="fd-report-note">{g.blocked} delivery entries reported blocked. No automatic publishing is activated by this dashboard.</p>}</div>
    </div>
    <div className="fd-panel fd-team-panel">
      <div className="fd-panel-head"><div><h2><Activity size={20}/> AI team reports</h2><p>Latest available reports from your existing monitoring agents. A received report does not establish that an agent is currently running.</p></div><span className="fd-report-status missing">Snapshot {snapshot.day}</span></div>
      <div className="fd-source-grid">
        <SourceCard title="Website inspector" icon={Globe2} source={website} day={day}><Number label="Public routes passed" value={w.routes_ok}/><p>{w.pages_rendered??'—'} pages rendered · {w.assets_ok??'—'} assets checked</p></SourceCard>
        <SourceCard title="SEO agent" icon={Search} source={seo} day={day}><Number label="Distinct sitemap URLs" value={s.urls}/><p>{s.high_issues??'—'} high-priority issues · {s.job_urls??'—'} job URLs</p></SourceCard>
        <SourceCard title="Security agent" icon={ShieldCheck} source={security} day={day}><Number label="Security-definer view errors" value={sec.view_errors}/><p>{sec.anon_warnings??'—'} anonymous · {sec.auth_warnings??'—'} authenticated function warnings</p></SourceCard>
        <SourceCard title="AI cost controller" icon={Wallet} source={cost} day={day}><div className="fd-report-number"><strong>{formatMoney(cost.numbers.spend_cents)}</strong><span>Verified reported spend</span></div><p>{cost.numbers.spend_cents===null?'No verified aggregate cost report available.':'Reported provider costs; coverage may be incomplete.'}</p></SourceCard>
      </div>
    </div>
    <div className="fd-panel fd-priorities">
      <div className="fd-panel-head"><div><h2><CheckCircle2 size={20}/> Recommended next steps</h2><p>Based on measured report findings. No action is executed automatically.</p></div></div>
      {priorities.length?priorities.map((p,i)=><div className="fd-priority-row" key={p.title}><span className="fd-priority-index">{String(i+1).padStart(2,'0')}</span><div><strong>{p.title}</strong><p>{p.note}</p></div>{p.id&&<button type="button" className="fd-text-action" onClick={()=>navigate(p.id)}>Review <ArrowUpRight size={14}/></button>}</div>):<p className="fd-report-note">No report-backed priorities available. Use the current review queues above.</p>}
    </div>
  </section>
}
