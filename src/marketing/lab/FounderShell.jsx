import React from 'react'
import { LayoutDashboard, BriefcaseBusiness, Phone, Inbox, FilePenLine, Clapperboard, AudioLines, FlaskConical, BarChart3, ShieldCheck, Sun, ArrowUpRight, ChevronRight, LogOut, OctagonAlert } from 'lucide-react'
import './founder-dashboard.css'

const groups=[
  {label:'Workspace',items:[['overview','Overview',LayoutDashboard],['leads','Job discovery',BriefcaseBusiness],['communications','Calls & invitations',Phone]]},
  {label:'Marketing',items:[['inbox','Daily AI inbox',Inbox],['content','Campaign editor',FilePenLine],['studio','Sunshine Studios',Clapperboard],['results','Campaign results',BarChart3]]},
  {label:'Sunshine',items:[['test','Test Center',FlaskConical],['voice','Voice studio',AudioLines]]},
  {label:'Administration',items:[['controls','Founder controls',ShieldCheck]]}
]
const entries=groups.flatMap(group=>group.items)
const descriptions={
  overview:'Your private EmviApp workspace.',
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
  return <div className="fd-brand"><span className="fd-brand-icon"><Sun size={24} strokeWidth={2.2}/></span><div><strong>Emvi<span>App</span></strong><small>Founder workspace</small></div></div>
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
          <div><h1>{current[1]}</h1><p>{descriptions[screen]}</p></div>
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
export function DashboardOverview({day,policy,localPaused,leadSummary,inboxPending,approved,navigate,onRefresh}){
  const reviewMode=policy&&!policy.paused&&!localPaused
  const dailyReady=reviewMode&&['research','write','review','daily'].every(x=>policy.permissions.includes(x))
  return <div className="fd-overview">
    <div className="fd-welcome">
      <div><p className="fd-welcome-date">{day} · Pacific</p><h2>Welcome back, Michael.</h2><p>Review your team's private work, then decide what happens next.</p></div>
      <div className="fd-welcome-actions"><button type="button" onClick={()=>navigate('inbox')}>Review AI inbox <ChevronRight size={17}/></button><button type="button" onClick={()=>navigate('test')}>Open Sunshine Test Center <ChevronRight size={17}/></button></div>
    </div>
    <div className="fd-section-heading"><h2>Attention needed</h2><button type="button" className="fd-text-action" onClick={onRefresh}>Refresh overview</button></div>
    <div className="fd-metrics">
      <Metric label="Job leads to review" value={leadSummary?.review} detail={leadSummary?'Pending owner confirmation':'Waiting for lead access'} icon={BriefcaseBusiness} go={()=>navigate('leads')}/>
      <Metric label="AI drafts to review" value={inboxPending} detail="Daily inbox · private" icon={Inbox} go={()=>navigate('inbox')}/>
      <Metric label="Saved job leads" value={leadSummary?.saved} detail="Available for invitation review" icon={Phone} go={()=>navigate('communications')}/>
      <Metric label="Current approvals" value={approved} detail="Test approvals, not publications" icon={ShieldCheck} go={()=>navigate('controls')}/>
    </div>
    <div className="fd-overview-grid">
      <section className="fd-panel">
        <h2>Sunshine operations</h2>
        {[
          ['Communications','Phone drafts, callbacks and invitations',Phone,'communications'],
          ['Test Center','Chat and voice rehearsal · fictional data',FlaskConical,'test'],
          ['Daily AI inbox','Bilingual drafts waiting for your review',Inbox,'inbox'],
          ['Sunshine Studios','Story scripts and feedback',Clapperboard,'studio'],
          ['Campaign editor','Research and prepare campaign copy',FilePenLine,'content']
        ].map(([label,note,Icon,id])=><button type="button" className="fd-work-row" key={id} onClick={()=>navigate(id)}><span className="fd-work-icon"><Icon size={19}/></span><span><strong>{label}</strong><small>{note}</small></span><ChevronRight size={17}/></button>)}
      </section>
      <section className="fd-panel fd-safety-card">
        <h2>Workspace status</h2>
        <dl>
          <div><dt>Founder engine</dt><dd><span className={'fd-status-pill '+(reviewMode?'ready':'locked')}>{!policy?'Locked':policy.paused?'Stopped':localPaused?'Browser paused':'Review mode'}</span></dd></div>
          <div><dt>Daily research & drafts</dt><dd><span className={'fd-status-pill '+(dailyReady?'ready':'locked')}>{dailyReady?'Permitted':'Not enabled'}</span></dd></div>
          <div><dt>Public publishing</dt><dd>Off</dd></div>
          <div><dt>Automatic paid generation</dt><dd>Off</dd></div>
          <div><dt>Environment</dt><dd>Private Prelaunch</dd></div>
        </dl>
        <p>Permissions and the emergency stop remain under your control.</p>
        <button className="fd-outline-action" type="button" onClick={()=>navigate('controls')}>Manage founder controls <ChevronRight size={16}/></button>
      </section>
    </div>
  </div>
}
