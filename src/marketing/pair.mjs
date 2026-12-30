import {researchBrief,writeStory} from './research.mjs'
import {createStoryId} from './story-id.mjs'

// A pair is saved together, after a final permission check. No listing details go to the model.
export async function preparePair(day,stories,model,signal,guard){
  if(!/^20\d\d-\d\d-\d\d$/.test(day)||new Date(day).toISOString().slice(0,10)!==day)
    throw Error('Invalid campaign day.')
  const briefs=researchBrief([])
  const offset=Math.floor(Date.parse(day)/86400000)
  const queue=[]
  const same=(a,b)=>a.en.trim().toLowerCase()===b.en.trim().toLowerCase()||
    a.vi.trim().toLowerCase()===b.vi.trim().toLowerCase()
  for(const owner of [true,false]){
    signal.throwIfAborted()
    await guard('write',signal)
    const brief=briefs[(offset+(owner?0:1))%briefs.length]
    const draft=await writeStory(brief,owner,model,signal)
    const prior=stories.find(x=>same(x,draft))
    if(prior){
      if(prior.owner!==owner)throw Error('Duplicate story. Review existing drafts.')
      queue.push(prior)
    }else{
      if(queue.some(x=>same(x,draft)))throw Error('Duplicate story. Try again.')
      queue.push({...draft,id:createStoryId(owner)})
    }
  }
  await guard('write',signal)
  signal.throwIfAborted()
  return queue
}
