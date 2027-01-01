// Pure presentation helpers. Null is unavailable, never silently converted to zero.
export function count(value){
  return Number.isSafeInteger(value)&&value>=0?value:null
}
export function buildExecutiveSummary({leadSummary,communicationSummary,inboxPending,approved,campaignTotals}){
  const review=count(leadSummary?.review)
  const saved=count(leadSummary?.saved)
  const callbacks=count(communicationSummary?.callbacks)
  const drafts=count(inboxPending)
  const approvals=count(approved)
  const tasks=[
    {id:'communications',label:'Requested callbacks',number:callbacks,description:'Review customer-requested follow-ups'},
    {id:'leads',label:'Job leads',number:review,description:'Check employer sources before saving'},
    {id:'inbox',label:'Bilingual drafts',number:drafts,description:'Review English and Vietnamese previews'}
  ]
  const pending=tasks.filter(x=>x.number!==null&&x.number>0)
  const allKnown=tasks.every(x=>x.number!==null)
  const pipeline=[
    {id:'leads',label:'To review',number:review,detail:'Discovered openings'},
    {id:'communications',label:'Saved',number:saved,detail:'Awaiting next steps'},
    {id:'communications',label:'Invited',number:count(communicationSummary?.waiting),detail:'Private invitations'},
    {id:'communications',label:'Confirmed previews',number:count(communicationSummary?.active),detail:'Private owner previews'}
  ]
  const outcomes=campaignTotals===null||campaignTotals===undefined?null:
    ['visits','signups','posts','applications','hires'].map(label=>({label,number:count(campaignTotals[label])}))
  return {review,saved,callbacks,drafts,approvals,tasks,pending,allKnown,pipeline,outcomes}
}
