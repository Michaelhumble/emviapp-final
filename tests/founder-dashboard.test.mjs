import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const shell=read('src/marketing/lab/FounderShell.jsx')
const founder=read('src/marketing/lab/founder.jsx')
const desk=read('src/pages/admin/MarketingDesk.jsx')
const leads=read('src/marketing/lab/Discovery.jsx')
const css=read('src/marketing/lab/founder-dashboard.css')

test('all ten private workspaces have desktop and mobile navigation',()=>{
  for(const id of ['overview','leads','communications','inbox','content','studio','results','test','voice','controls'])assert.match(shell,new RegExp("\\['"+id+"'"))
  assert.match(shell,/aria-current=\{screen===id\?'page'/)
  assert.match(shell,/value=\{screen\}[^>]*onChange=\{e=>navigate\(e.target.value\)/)
  assert.match(css,/@media\(max-width:800px\)[\s\S]*?\.fd-sidebar\{display:none\}/)
  assert.match(css,/\.fd-topbar\{position:sticky/)
})
test('overview navigation is wired to real gated counts instead of invented figures',()=>{
  assert.match(desk,/leadSummary=\{leadAllowed\?leadSummary:null\}/)
  assert.match(desk,/inbox.filter\(x=>!records\[x.id\]\?\.approved\).length/)
  assert.match(desk,/approved=\{policy\?\.active\?\.length\?\?null\}/)
  assert.match(shell,/value\?\?'—'/)
  assert.match(leads,/onSummary\?\.\(data\?\{review:data.leads.filter/)
})
test('review routing retains gated operations and keeps the global stop accessible',()=>{
  assert.match(desk,/hidden=\{!showSection\('leads','communications'\)\}/)
  assert.match(desk,/navigate\('content'\);requestAnimationFrame/)
  assert.match(desk,/await verify\(signal,true\)/)
  assert.match(desk,/disabled=\{paused\|\|busy\}/)
  assert.match(leads,/navigate\('leads'\);requestAnimationFrame/)
  assert.match(shell,/onClick=\{stop\}/)
  assert.match(founder,/await confirmedStop\(client\)/)
  assert.match(founder,/await checkFounderLab\(control,client\)/)
})
test('search and pagination do not change stored lead decisions',()=>{
  assert.match(leads,/r.decision===filter&&/)
  assert.match(leads,/matched.slice\(currentPage\*pageSize,\(currentPage\+1\)\*pageSize\)/)
  assert.match(leads,/onClick=\{\(\)=>load\(r.id,key\)\}/)
  assert.match(leads,/onChange=\{e=>\{setSearch\(e.target.value\);setPage\(0\)\}\}/)
})
