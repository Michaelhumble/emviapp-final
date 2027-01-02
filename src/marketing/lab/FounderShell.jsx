import React,{useState} from 'react'
import { LayoutDashboard, BriefcaseBusiness, Phone, Inbox, FilePenLine, Clapperboard, AudioLines, FlaskConical, BarChart3, ShieldCheck, Sun, ArrowUpRight, ChevronRight, LogOut, OctagonAlert, RefreshCw, CalendarDays, LockKeyhole, TrendingUp, ArrowRight, CheckCircle2, Wallet, Users, CircleDollarSign } from 'lucide-react'
import './founder-dashboard.css'
import {buildExecutiveSummary} from './executive-summary.mjs'
import {FounderReports,useFounderReports} from './FounderReports.jsx'
import {formatMoney} from './report-metrics.mjs'
import FounderStageStatus from './FounderStageStatus.jsx'

const groups=[
  {label:'Workspace',items:[['overview','Overview',LayoutDashboard],['leads','Job discovery',BriefcaseBusiness],['communications','Calls & invitations',Phone]]},
  {label:'Marketing',items:[['inbox','Daily AI inbox',Inbox],['content','Campaign editor',FilePenLine],['studio','Sunshine Studios',Clapperboard],['results','Campaign results',BarChart3]]},
  {label:'Sunshine',items:[['test','Test Center',FlaskConical],['voice','Voice studio',AudioLines]]},
  {label:'Administration',items:[['controls','Founder controls',ShieldCheck]]}
]
const entries=groups.flatMap(group=>group.items)
const descriptions={
  overview:'Your private business overview.',
  leads:'Review sources, save promising openings or dismiss them.',
  communications:'Review requested callbacks, phone drafts and private invitations.',
  inbox:'Review the latest bilingual drafts before approving.',
  content:'Prepare, edit and review bilingual campaign copy.',
  studio:'Review original scripts and leave feedback.',
  results:'Record confirmed campaign outcomes. Not live analytics.',
  test:'Rehearse the customer journey without real calls, texts or payments.',
  voice:'Review the current Vietnamese voice and previous auditions.',
  controls:'Manage permissions, pause work and review recent decisions.'
}
export function FounderBrand(){
  return <div className="fd-brand"><span className="fd-brand-icon"><Sun size={24} strokeWidth={2.2}/></span><div><strong>Emvi<span>App</span></strong><small>Mission Control</small></div></div>
}
export default function FounderShell({screen,navigate,status,busy,message,stop,exit,children}){
  const current=entries.find(([id])=>id===screen)||entries[0]
  const engineLabel=status==='review'?'Review mode':status==='stopped'?'Stopped':status==='local'?'Browser paused':'Checking / locked'
  return <div className="fd-shell">
    <aside className="fd-sidebar">
      <FounderBrand/>
      <div className="fd-private"><ShieldCheck size={14}/> Private Prelaunch</div>
      <nav aria-label="Founder navigation" className="fd-nav">
        {groups.map(group=><div className="fd-nav-group" key={group.label}>
          <p>{group.label}</p>
          {group.items.map(([id,label,Icon])=><button key={id} type="button" aria-current={screen===id?'page':undefined} disabled={busy} onClick={()=>navigate(id)} className={'fd-nav-item'+(screen===id?' is-current':'')}><Icon size={18} strokeWidth={1.8}/><span>{label}</span>{screen===id&&<ChevronRight size={14}/>}</button>)}
        </div>)}
      </nav>
      <div className="fd-sidebar-bottom"><span className={'fd-dot '+status}/><span>{engineLabel}</span><small>Public publishing is off</small></div>
    </aside>
    <main className="fd-main">
      <header className="fd-topbar">
        <div className="fd-mobile-brand"><FounderBrand/></div>
        <div className="fd-breadcrumb"><span>Founder</span><ChevronRight size={14}/><strong>{current[1]}</strong></div>
        <div className="fd-top-actions">
          <span className={'fd-engine '+status}><span className="fd-dot"/>{engineLabel}</span>
          <button type="button" className="fd-stop" disabled={busy} onClick={stop}><OctagonAlert size={17}/><span>Stop test engine</span></button>
          <button type="button" className="fd-exit" disabled={busy} onClick={exit} aria-label="Exit and clear tab" title="Exit and clear tab"><LogOut size={17}/><span>Sign out</span></button>
        </div>
        <div className="fd-mobile-nav"><label htmlFor="fd-page">Workspace</label><select id="fd-page" value={screen} disabled={busy} onChange={e=>navigate(e.target.value)}>
          {groups.map(group=><optgroup label={group.label} key={group.label}>{group.items.map(([id,label])=><option key={id} value={id}>{label}</option>)}</optgroup>)}
        </select></div>
      </header>
      {message&&<div className="fd-alert" role="alert">{message}</div>}
      <div className="fd-content">
        <section className="fd-page-heading" aria-label="Current workspace">
          <div><h1>{screen==='overview'?'Founder HQ':current[1]}</h1><p>{descriptions[screen]}</p></div>
          <span className="fd-secure"><ShieldCheck size={16}/> Founder only</span>
        </section>
        {children}
      </div>
    </main>
  </div>
}

function Metric({label,value,detail,icon:Icon,go}){
  return <button type="button" className="fd-metric" onClick={go}>
    <div><span className="fd-metric-icon"><Icon size={19}/></span><ArrowUpRight size={17} className="fd-metric-arrow"/></div>
    <span className="fd-metric-label">{label}</span><strong>{value??'—'}</strong><small>{detail}</small>
  </button>
}

function PanelHead({title,detail,action,onClick}){
  return <div className="fd-panel-head"><div><h2>{title}</h2>{detail&&<p>{detail}</p>}</div>{action&&<button type="button" className="fd-text-action" onClick={onClick}>{action}<ArrowUpRight size={14}/></button>}</div>
}

export function DashboardOverview({day,policy,localPaused,leadSummary,communicationSummary,inboxPending,approved,campaignTotals,navigate,onRefresh,reportClient}){
  const reviewMode=policy&&!policy.paused&&!localPaused
  const dailyReady=reviewMode&&['research','write','review','daily'].every(x=>policy.permissions.includes(x))
  const [reportRevision,refreshReport]=useState(0)
  const reportState=useFounderReports(reportClient,policy?.epoch,!!(reviewMode&&policy.permissions.includes('review')),reportRevision)
  const reports=reportState.snapshot?.reports
  const x=buildExecutiveSummary({leadSummary,communicationSummary,inboxPending,approved,campaignTotals})
  const next=x.pending[0]
  const last=leadSummary?.last
  const dateLabel=/^\d{4}-\d{2}-\d{2}$/.test(day)?new Date(day+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}):day
  return <div className="fd-overview">
    <section className="fd-welcome fd-executive-hero">
      <div className="fd-hero-main">
        <div className="fd-welcome-date"><CalendarDays size={14}/>{dateLabel} · Pacific</div>
        <h2>Welcome back,<br/><em>Michael.</em></h2>
        <p>Run EmviApp from one place. See what Sunshine has prepared and decide what moves forward.</p>
        <div className="fd-welcome-actions"><button type="button" onClick={()=>navigate(next?.id||'inbox')}>{next?'Review '+next.label.toLowerCase():'Review AI inbox'} <ArrowRight size={17}/></button><button type="button" onClick={()=>navigate('test')}><Sun size={16}/> Test Sunshine <ChevronRight size={16}/></button></div>
      </div>
      <div className="fd-briefing">
        <div className="fd-brief-heading"><Sun size={20}/><div><strong>Sunshine briefing</strong><small>Today's priorities</small></div></div>
        {x.tasks.map(task=><button key={task.id} type="button" onClick={()=>navigate(task.id)}><span>{task.label}<small>{task.number===null?'Not available':task.description}</small></span><b>{task.number??'—'}</b><ChevronRight size={15}/></button>)}
        <div className="fd-brief-footer">{x.pending.length?'Review before taking action.':x.allKnown?'No pending items in these queues.':'Refresh to check unavailable queues.'}</div>
      </div>
    </section>
    <div className="fd-section-heading"><h2>At a glance</h2><button type="button" className="fd-text-action" onClick={()=>{onRefresh();refreshReport(n=>n+1)}}><RefreshCw size={14}/> Refresh overview</button></div>
    <div className="fd-metrics">
      <Metric label="Job leads to review" value={x.review} detail={x.review===null?'Not available':'Pending owner confirmation'} icon={BriefcaseBusiness} go={()=>navigate('leads')}/>
      <Metric label="Requested callbacks" value={x.callbacks} detail={x.callbacks===null?'Not available':'Customer-requested follow-ups'} icon={Phone} go={()=>navigate('communications')}/>
      <Metric label="AI drafts to review" value={x.drafts} detail={x.drafts===null?'Not available':'Daily inbox · private'} icon={Inbox} go={()=>navigate('inbox')}/>
      <Metric label="Current approvals" value={x.approvals} detail={x.approvals===null?'Not available':'Test approvals, not publications'} icon={ShieldCheck} go={()=>navigate('controls')}/>
    </div>
    <section className="fd-panel fd-pipeline">
      <PanelHead title="Owner acquisition" detail="Follow private opportunities from discovery to owner confirmation." action="Open leads" onClick={()=>navigate('leads')}/>
      <div className="fd-pipeline-grid">{x.pipeline.map((stage,i)=><button key={stage.label} type="button" onClick={()=>navigate(stage.id)} className="fd-stage"><span className="fd-stage-top"><span>{stage.label}</span>{i<3?<ChevronRight size={16}/>:<CheckCircle2 size={16}/>}</span><strong>{stage.number??'—'}</strong><small>{stage.number===null?'Not available':stage.detail}</small></button>)}</div>
      <div className="fd-panel-foot"><span>{last?'Last discovery: '+last.day+' Pacific · '+(Number.isSafeInteger(last.added)&&last.added>=0?last.added+' new':'Count unavailable'):'Discovery check unavailable'}</span><span>Saved includes invited and confirmed previews. Not public listings or customers.</span></div>
    </section>
    <FounderStageStatus key={reviewMode&&policy.permissions.includes('review')?policy.epoch:'stage-locked'} client={reportClient} epoch={reviewMode&&policy.permissions.includes('review')?policy.epoch:null} allowed={!!(reviewMode&&policy.permissions.includes('review'))}/>
    <FounderReports snapshot={reportState.snapshot} status={reportState.status} day={day} navigate={navigate}/>
    <div className="fd-overview-grid">
      <section className="fd-panel fd-operations">
        <PanelHead title="Sunshine operations" detail="Your AI workflows and founder tools."/>
        {[
          ['Sales & communication','Phone drafts, requested callbacks and invitations',Phone,'communications'],
          ['Test Center','Rehearse chat and voice with fictional customers',FlaskConical,'test'],
          ['Daily AI inbox','Review private bilingual drafts',Inbox,'inbox'],
          ['Sunshine Studios','Original story scripts and feedback',Clapperboard,'studio'],
          ['Campaign editor','Research and prepare marketing copy',FilePenLine,'content'],
          ['Voice studio','Review Vietnamese voices and auditions',AudioLines,'voice']
        ].map(([label,note,Icon,id])=><button type="button" className="fd-work-row" key={id} onClick={()=>navigate(id)}><span className="fd-work-icon"><Icon size={19}/></span><span><strong>{label}</strong><small>{note}</small></span><ChevronRight size={17}/></button>)}
      </section>
      <section className="fd-panel fd-business">
        <PanelHead title="Business performance" detail="Verified results, never estimated." action="Results" onClick={()=>navigate('results')}/>
        <div className="fd-financial-rows">{[[CircleDollarSign,'Reported revenue',reports?.growth.numbers.revenue_cents==null?null:formatMoney(reports.growth.numbers.revenue_cents)],[Users,'Verified customers',reports?.growth.numbers.verified_customers??null],[Wallet,'Reported AI spend',reports?.cost.numbers.spend_cents==null?null:formatMoney(reports.cost.numbers.spend_cents)]].map(([Icon,label,value])=><div key={label}><span className="fd-work-icon"><Icon size={18}/></span><strong>{label}</strong><span className="fd-disconnected">{value??'Not connected'}</span></div>)}</div>
        <div className="fd-outcomes"><h3><TrendingUp size={17}/> Manual campaign totals</h3>{x.outcomes?<div className="fd-outcome-grid">{x.outcomes.map(o=><div key={o.label}><b>{o.number??'—'}</b><span>{o.label}</span></div>)}</div>:<p>No manual results recorded in this tab.</p>}<p>These are manually entered campaign results, not live marketplace analytics.</p></div>
      </section>
    </div>
    <section className="fd-panel fd-safety-card fd-safety-wide">
      <PanelHead title="Founder control" detail="Private by design. You decide when to enable work." action="Manage controls" onClick={()=>navigate('controls')}/>
      <dl>
        <div><dt>Founder engine</dt><dd><span className={'fd-status-pill '+(reviewMode?'ready':'locked')}>{!policy?'Locked':policy.paused?'Stopped':localPaused?'Browser paused':'Review mode'}</span></dd></div>
        <div><dt>Daily research & drafts</dt><dd><span className={'fd-status-pill '+(dailyReady?'ready':'locked')}>{dailyReady?'Permitted':'Not enabled'}</span></dd></div>
        <div><dt>Public publishing</dt><dd>Off</dd></div>
        <div><dt>Automatic paid generation</dt><dd>Off</dd></div>
      </dl>
      <p><LockKeyhole size={14}/> Private Prelaunch · Emergency stop remains available above.</p>
    </section>
  </div>
}
