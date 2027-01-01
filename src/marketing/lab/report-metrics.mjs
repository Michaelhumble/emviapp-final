// Read-only, aggregate-only snapshot presentation. Missing data is not zero.
const fields={
  growth:['accounts','signed_in','jobs','applications','candidates','approved','held','published','blocked','verified_customers','revenue_cents'],
  website:['routes_ok','pages_rendered','assets_ok'],
  seo:['urls','job_urls','high_issues'],
  security:['view_errors','anon_warnings','auth_warnings'],
  cost:['spend_cents']
}
export function safeCount(value){
  return Number.isSafeInteger(value)&&value>=0&&value<=999999999?value:null
}
const date=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))?value:null
export function readReportSnapshot(raw){
  if(!raw||!date(raw.day)||!Array.isArray(raw.reports)||raw.reports.length!==5)return null
  const reports={}
  for(const entry of raw.reports){
    if(!entry||!Object.hasOwn(fields,entry.source)||Object.hasOwn(reports,entry.source))return null
    const asOf=date(entry.as_of)
    const from=date(entry.period_start),to=date(entry.period_end)
    if(asOf&&asOf>raw.day)return null
    if((from&&!to)||(!from&&to)||(from&&to&&(from>to||to>asOf)))return null
    const numbers={}
    for(const k of fields[entry.source])numbers[k]=asOf?safeCount(entry.metrics?.[k]):null
    reports[entry.source]={asOf,from,to,numbers}
  }
  return {day:raw.day,reports}
}
export function reportLabel(report,today){
  if(!report?.asOf)return 'Unavailable'
  return report.asOf===today?'Reported today':'As of '+report.asOf
}
export function formatMoney(cents){
  return safeCount(cents)===null?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100)
}
export function executivePriorities(report){
  if(!report)return []
  const g=report.reports.growth?.numbers||{},seo=report.reports.seo?.numbers||{},security=report.reports.security?.numbers||{}
  const tasks=[]
  if(g.jobs===0)tasks.push({id:'leads',title:'Activate genuine job listings',note:'The growth report found no new unseeded job records in its reporting window.'})
  if(g.published===0&&g.candidates>0)tasks.push({id:'inbox',title:'Review the private content queue',note:'The report shows content prepared, but no confirmed publications. Publishing remains separate and subject to approval.'})
  if(seo.high_issues>0)tasks.push({id:null,title:'Review SEO improvements',note:'The latest SEO report identified high-priority technical issues.'})
  if(security.anon_warnings>0||security.auth_warnings>0)tasks.push({id:null,title:'Review remaining security findings',note:'The latest security report still lists privileged-function warnings.'})
  return tasks
}
