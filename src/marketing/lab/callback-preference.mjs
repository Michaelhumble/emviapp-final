// Private callback preference. A preferred time is not a confirmed booking.
// No phone number, transport, storage or automatic retry in this module.
export const ZONES = Object.freeze({
  'America/Los_Angeles':'Pacific', 'America/Denver':'Mountain',
  'America/Phoenix':'Arizona', 'America/Chicago':'Central',
  'America/New_York':'Eastern', 'America/Anchorage':'Alaska', 'Pacific/Honolulu':'Hawaii'
})
const MIN = 5*60*1000, MAX = 7*24*60*60*1000
export function initialZone(zone=Intl.DateTimeFormat().resolvedOptions().timeZone){
  return Object.hasOwn(ZONES,zone)?zone:'America/Los_Angeles'
}
function wallAt(ms,zone){
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{
    timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).formatToParts(ms).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]))
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}
export function callbackPreference(choice,local,zone,now=Date.now(),until=null){
  if(choice==='soon')return {preference:'soon',preferred_at:null,time_zone:null}
  if(choice!=='schedule'||!Object.hasOwn(ZONES,zone)||typeof local!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local))return null
  const base=Date.parse(local+':00Z')
  if(!Number.isFinite(base)||new Date(base).toISOString().slice(0,16)!==local)return null
  // Confirm a unique wall time; reject the ambiguous fall-back hour and spring gap.
  // All allowlisted US time zones use whole-hour offsets in this scheduling horizon.
  const matches=[]
  for(let offset=3;offset<=11;offset++){
    const candidate=base+offset*60*60*1000
    if(wallAt(candidate,zone)===local)matches.push(candidate)
  }
  if(matches.length!==1)return null
  const when=matches[0], expiry=until?Date.parse(until):Infinity
  if(when<now+MIN||when>now+MAX||!(when<expiry))return null
  return {preference:'schedule',preferred_at:new Date(when).toISOString(),time_zone:zone}
}
export function validPreference(value){
  if(!value||typeof value!=='object')return false
  if(value.preference==='soon')return value.preferred_at===null&&value.time_zone===null
  return value.preference==='schedule'&&typeof value.preferred_at==='string'&&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|\+00:00)$/.test(value.preferred_at)&&
    Number.isFinite(Date.parse(value.preferred_at))&&Object.hasOwn(ZONES,value.time_zone)
}
export function preferenceLabel(value,vi=false){
  if(!validPreference(value))return vi?'Chưa có thời gian hợp lệ':'No valid callback preference'
  if(value.preference==='soon')return vi?'Khi có thể gọi sớm nhất':'As soon as available'
  return new Intl.DateTimeFormat(vi?'vi-US':'en-US',{timeZone:value.time_zone,dateStyle:'medium',timeStyle:'short'}).format(Date.parse(value.preferred_at))+' · '+ZONES[value.time_zone]
}
export function demoCallback(previous,operation,preference,agreed){
  if(operation==='read')return previous??{state:'available'}
  if(operation==='withdraw'&&['requested','approved'].includes(previous?.state))return {state:'closed'}
  if(agreed!==true||!validPreference(preference))return null
  if(operation==='request'&&previous?.state==='available'||operation==='reschedule'&&previous?.state==='requested')return {state:'requested',...preference}
  return null
}
