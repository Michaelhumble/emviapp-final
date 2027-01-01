import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readReportSnapshot,reportLabel,formatMoney,executivePriorities} from '../src/marketing/lab/report-metrics.mjs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const base={day:'2027-01-01',reports:['growth','website','seo','security','cost'].map(source=>({source,as_of:null,period_start:null,period_end:null,metrics:{}}))}
test('report presentation distinguishes verified zero and unavailable finance',()=>{
 const input=structuredClone(base)
 Object.assign(input.reports[0],{as_of:'2027-01-01',period_start:'2026-12-25',period_end:'2026-12-31',metrics:{accounts:1,jobs:0,published:0,candidates:8}})
 const s=readReportSnapshot(input)
 assert.equal(s.reports.growth.numbers.jobs,0)
 assert.equal(s.reports.growth.numbers.verified_customers,null)
 assert.equal(s.reports.cost.numbers.spend_cents,null)
 assert.equal(formatMoney(null),'—')
 assert.equal(formatMoney(0),'$0.00')
 assert.equal(reportLabel(s.reports.growth,'2027-01-02'),'As of 2027-01-01')
 assert.equal(executivePriorities(s).length,2)
})
test('invalid/future sources and non-numeric data cannot become metrics',()=>{
 const invalid=structuredClone(base)
 invalid.reports[1].source='growth'
 assert.equal(readReportSnapshot(invalid),null)
 const future=structuredClone(base)
 future.reports[0].as_of='2027-01-02'
 assert.equal(readReportSnapshot(future),null)
 const bad=structuredClone(base)
 Object.assign(bad.reports[0],{as_of:'2027-01-01',metrics:{jobs:'10',accounts:-1,signed_in:1.2,unknown:100}})
 const x=readReportSnapshot(bad)
 assert.equal(x.reports.growth.numbers.jobs,null)
 assert.equal(x.reports.growth.numbers.accounts,null)
 assert.equal(x.reports.growth.numbers.signed_in,null)
 assert.equal(x.reports.growth.numbers.unknown,undefined)
})
test('snapshot is restricted and respects founder stop, epoch and one deposit per day',()=>{
 const sql=read('supabase/migrations/20270101215600_founder_hq_private_report_snapshot.sql')
 assert.match(sql,/enable row level security/)
 assert.match(sql,/revoke all on emvi_control.hq_report_snapshots from public,anon,authenticated,service_role/)
 assert.match(sql,/p\.paused/)
 assert.match(sql,/expected is distinct from p\.epoch/)
 assert.match(sql,/for update/)
 assert.match(sql,/primary key\(owner_id,day\)/)
 assert.match(sql,/perform emvi_control.marketing_control\('status'\)/)
 assert.match(sql,/where singleton and founder=auth.uid\(\) and epoch=expected and not paused/)
 assert.match(sql,/revoke all on function emvi_control.hq_report_deposit\(uuid,date,jsonb\) from public,anon,authenticated,service_role/)
 assert.match(read('src/marketing/lab/FounderReports.jsx'),/state.epoch!==epoch/)
 assert.match(read('src/marketing/lab/FounderShell.jsx'),/reviewMode&&policy.permissions.includes\('review'\)/)
})
