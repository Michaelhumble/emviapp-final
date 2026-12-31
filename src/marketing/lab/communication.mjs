export function summarize(rows,desk,now=Date.now()){
  const saved=new Map(rows.filter(r=>r.decision==='saved').map(r=>[r.id,r]))
  const queue=desk.calls.filter(c=>saved.has(c.lead)&&c.state==='requested'&&Date.parse(c.until)>now)
    .map(c=>({...c,...{salon:saved.get(c.lead)}})).sort((a,b)=>Date.parse(a.until)-Date.parse(b.until))
  const stages=[...saved.keys()].map(id=>desk.stages[id])
  return {queue,review:rows.filter(r=>r.decision==='review').length,saved:saved.size,
    waiting:stages.filter(s=>s==='waiting').length,active:stages.filter(s=>s==='active').length,
    ready:stages.filter(s=>!s||s==='expired'||s==='revoked').length}
}

export function readTotals(raw,now=Date.now()){
  if(raw.length>400)return null
  try{
    const data=JSON.parse(raw)
    const age=now-Date.parse(data.asOf)
    if(data.type!=='emvi-30-v1'||Object.keys(data).length!==6||!Number.isFinite(age)||age< -60000||age>86400000)return null
    if(!['published','open','applications','hired'].every(k=>Number.isSafeInteger(data[k])&&data[k]>=0))return null
    return data.hired<=data.applications&&data.open<=data.published?data:null
  }catch{return null}
}
