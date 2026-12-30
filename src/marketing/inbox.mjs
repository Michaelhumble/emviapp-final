// The inbox is read-only. Never import approval state, links to post, or arbitrary fields.
export function inboxStories(rows){
  if(!Array.isArray(rows)||rows.length>7)throw Error('Invalid inbox')
  return rows.flatMap(({day,batch,drafts})=>{
    if(!/^20\d\d-\d\d-\d\d$/.test(day)||!/^([0-9a-f]{8}-)([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(batch)
      ||!Array.isArray(drafts)||drafts.length!==2)throw Error('Invalid pair')
    return drafts.map(({topic,en,vi,source,fact,shot},index)=>{
      if(![topic,en,vi,source,fact,shot].every(x=>typeof x==='string'&&x.trim().length>=3&&x.length<=350)
        ||!/^https:\/\/(www\.)?(bls\.gov|onetonline\.org|osha\.gov|cdc\.gov)\/[a-zA-Z0-9._~/-]+$/.test(source))
        throw Error('Invalid draft')
      const owner=index===0
      return {id:(owner?'so':'st')+batch.replaceAll('-','').slice(-16),day,topic,en,vi,owner,shot,
        method:'Daily AI draft',evidence:{asOf:day,url:source,fact}}
    })
  })
}
