// UI rehearsal only. There are no remote credentials or export authorizations.
export function simulation(){
  let epoch=crypto.randomUUID(),paused=true,seq=0
  const grants=new Set(['research','write','review'])
  const available=['research','write','review']
  const events=[],active=new Map()
  const now=new Date().toISOString()
  const jobs=['Weekend gel technician','Part-time nail art technician'].map(title=>({
    title:'Sample · '+title,category:'Nails',id:crypto.randomUUID(),status:'active',location:'San Jose',
    updated_at:now,created_at:now,seed_tag:null
  }))
  return {
    from(table){
      if(table!=='jobs')throw Error('Transfers are disabled in rehearsal.')
      let id=null,signal
      return {
        select(){return this},is(){return this},order(){return this},limit(){return this},
        eq(k,v){if(k==='id')id=v;return this},
        abortSignal(s){signal=s;s.throwIfAborted();return {data:jobs,single(){
          signal.throwIfAborted();return {data:jobs.find(j=>j.id===id)}
        }}}
      }
    },
    rpc(name,{op,expected,capability,creative_id}){
      if(name!=='marketing_control')throw Error('Unsupported simulation')
      return {abortSignal(signal){
        signal.throwIfAborted()
        let ok=false,receipt=null
        if(op==='status')ok=true
        else if(op==='revoke'){active.delete(creative_id);ok=true}
        else if(op==='pause'||(expected===epoch&&(op==='resume'||
          (['enable','disable'].includes(op)&&available.includes(capability))))){
          if(op==='pause'||op==='resume')paused=op==='pause'
          if(op==='enable')grants.add(capability)
          if(op==='disable')grants.delete(capability)
          active.clear();epoch=crypto.randomUUID();ok=true
        }else if(!paused&&expected===epoch){
          if(op==='check')ok=grants.has(capability)
          if(op==='approve'&&grants.has('review')){
            receipt='simulation-'+crypto.randomUUID()
            active.set(creative_id,receipt);ok=true
          }
        }
        if(op!=='status'){
          events.unshift({seq:++seq,happened:new Date().toISOString(),action:op,
            subject:creative_id||capability,outcome:ok?'ok':'denied'})
          events.splice(20)
        }
        return {data:{ok,receipt,epoch,paused,permissions:[...grants],events:[...events],active:[...active.keys()]}}
      }}
    }
  }
}

