// No phone numbers, private tokens or payment information in the preview fixtures.
export const demoDraft = Object.freeze({business:'Pearl Garden · Demo',city:'San Jose, CA',role:'2 full-time nail technicians; 1 pedicure technician',schedule:'full',pay:'',note:'Two full-time nail techs and one pedicure tech. Confirm the schedule for the pedicure role.'})
export function validRole(role){
  return typeof role==='string' && role.trim().length>=2 && role.length<=80 &&
    !/[<>@\u0000-\u001f\u007f]|https?:|www\.|([0-9][ .()+-]*){10}/i.test(role)
}
export function phoneReviewLink(origin,token){
  if(!/^[a-f0-9]{64}$/.test(token)||!/^https:\/\/[a-z0-9.-]+$/i.test(origin))throw Error('Invalid review link')
  return origin+'/owner.html#phone.'+token
}
export function textPreview(link,language='en'){
  const url=new URL(link)
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.pathname!=='/owner.html'||!/^#phone\.[a-f0-9]{64}$/.test(url.hash))throw Error('Invalid link')
  return language==='vi'?'EmviApp: Em là Sunshine. Đây là bản nháp tuyển thợ anh chị đã yêu cầu: '+link+' . Xin kiểm tra và xác nhận. Chưa đăng công khai. Soạn STOP để ngừng nhận tin.':'EmviApp: Sunshine here. Your requested hiring draft is ready: '+link+' . Please review and confirm. Nothing is public yet. Reply STOP to opt out.'
}
export function demoPhoneReply(kind,details,validDetails){
  if(kind==='read')return {...demoDraft}
  if(kind==='decline')return {stage:'declined'}
  if(kind==='confirm'&&details.consent===true&&validRole(details.role)&&validDetails(details))return {stage:'active'}
  return null
}
