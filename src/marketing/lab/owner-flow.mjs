export const schedules={full:['Full-time','Toàn thời gian'],part:['Part-time','Bán thời gian'],both:['Full or part-time','Toàn hoặc bán thời gian'],flex:['Flexible','Linh hoạt']}
export function validDetails(d){
  return Object.hasOwn(schedules,d.schedule)&&d.city.trim().length>=2&&['city','pay','note'].every(k=>
    typeof d[k]==='string'&&d[k].length<=(k==='note'?260:80)&&!/[<>@\u0000-\u001f]|https?:|www\.|([0-9][ .()+-]*){10}/i.test(d[k]))
}
export function invitation(origin,ticket){
  if(!/^[a-f0-9]{64}$/.test(ticket))throw Error('Invalid link')
  return origin+'/owner.html#'+ticket
}
export function demoReply(kind,d){
  if(kind==='request'&&d.consent===true)return {callback:'requested'}
  if(kind==='cancel')return {callback:'cancelled'}
  if(kind==='read')return {business:'Pearl Garden · Demo',city:'San Jose, CA',role:'Nail technician'}
  if(kind==='decline')return {stage:'declined'}
  if(kind==='confirm'&&d.consent===true&&validDetails(d))return {stage:'active'}
  return null
}
