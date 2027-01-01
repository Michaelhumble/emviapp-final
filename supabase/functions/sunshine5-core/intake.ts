// Pure intake for the four supported journeys. User turns only, no persistence or authorization.
import { fold, preferences, services, schedules, type Preferences } from './search.ts';
type Role = { count: number; specialty: string; schedule?:string };
type Intake = { city?:string; salonType?:string; money?:string; pay?:string; roles:Role[]; prefs?:Preferences; corrected?:boolean };
const numbers: Record<string,number> = {one:1,two:2,three:3,four:4,five:5,mot:1,hai:2,ba:3,bon:4,nam:5};
const cityStop = /\b(yes|no|ok|okay|please|thanks?|hello|hi|unknown|unsure|maybe|not|know|later|need|want|what|how|draft|listing|salon|nail|hair|work|job|pedicure|weekend|full|part|tiem|tho|tuyen|sang|mua|can|muon|lam|gia|soan|tin|khong|em|anh|chi|duoc|roi|chua|dung)\b/;
export function cityIn(text:string, bare=false) {
  const explicit = text.match(/(?:\b(?:in|near|around)\s+|\bcity[: ]+|(?:ở|tại|khu vực|thành phố)[: ]+)([\p{L}][\p{L} .'-]{1,45})/iu)?.[1];
  const raw = explicit ?? (bare ? text.trim() : '');
  const city = raw.split(/[,;!?]|\s+(?:for|with|need|looking|under|over|budget|full|part|weekends?|làm|cần|muốn|tìm|chuyên|giá|tầm|dưới|tuyển)(?=\s|$|-)/iu)[0].replace(/[.!?]+$/,'').trim();
  return /^[\p{L}][\p{L} .'-]{1,45}$/u.test(city) && city.split(/\s+/).length<=4 && !cityStop.test(fold(city)) ? city : undefined;
}
function budgetIn(text:string) {
  return text.match(/(?:\$\s*(?:\d{1,3}(?:,\d{3}){1,2}|\d{1,9})(?:\.\d{1,2})?(?:\s*[kKmM](?=\b))?(?!\d)|\b\d{1,6}(?:\.\d{1,2})?\s*(?:k\s*usd|triệu đồng|trieu dong|USD|VND|đô la)\b)/iu)?.[0];
}
function payIn(text:string) {
  const amounts = text.match(/(?:\$\s*\d{1,5}(?:\.\d{1,2})?\s*(?:\/|per\s+|mỗi\s+)(?:hour|hr|day|week|giờ|ngày|tuần)\b|\b(?:100|[1-9]?\d)\s*%)/giu);
  return amounts?.slice(0,3).map(s=>s.trim()).join(', ');
}
function types(text:string) {return fold(text).match(/\b(nail|hair|barber|lash|spa|skincare|massage|makeup)\b/)?.[1];}
function rolesIn(text:string):Role[] {
  const words=fold(text);
  // Segment each explicitly counted role independently. Never assign one role's schedule to the next.
  const segments=words.split(/\b(?:and|plus|va|voi|them)\b/);
  return segments.flatMap(part=>{
    const m=part.match(/\b(one|two|three|four|five|mot|hai|ba|bon|nam|[1-9]\d?)\b(?:\s+\w+){0,8}/);
    if(!m)return [];
    const count=numbers[m[1]] ?? Number(m[1]);
    const content=m[0];
    const isRole=/\b(techs?|technicians?|stylists?|staff|employees?|specialists?|artists?|barbers?|estheticians?|aestheticians?|therapists?|receptionists?|managers?|tho|pedicures?|pedi|chan|manicures?|nails?|lash|toc|noi mi|massage|makeup|da)\b/.test(content);
    // "two full-time and one pedicure" is a common shorthand within an established hire intent.
    const schedule=/\b(full ?time|toan thoi gian)\b/.test(content)?'full-time':/\b(part ?time|ban thoi gian)\b/.test(content)?'part-time':/\b(weekends?|cuoi tuan)\b/.test(content)?'weekends':undefined;
    if(!isRole&&!schedule)return [];
    const specialty=/\b(pedicures?|pedi|chan)\b/.test(content)?'pedicure':/\b(acrylic|bot)\b/.test(content)?'acrylic':/\b(gel)\b/.test(content)?'gel':/\b(hair|stylists?|toc)\b/.test(content)?'hair':/\b(lash|noi mi)\b/.test(content)?'lash':/\b(barbers?)\b/.test(content)?'barber':/\b(estheticians?|aestheticians?|skincare|cham soc da)\b/.test(content)?'skincare':/\b(massage)\b/.test(content)?'massage':/\b(makeup|trang diem)\b/.test(content)?'makeup':/\b(managers?|quan ly)\b/.test(content)?'manager':/\b(receptionists?|le tan)\b/.test(content)?'receptionist':/\b(nails?|manicures?)\b/.test(content)?'nail':'beauty technician';
    return [{count,specialty,schedule}];
  });
}
// Only change an explicitly identified schedule when it belongs to exactly one role.
// Ambiguous corrections are left unchanged and clarified in the conversation.
export const correctionRequest = /\b(?:actually|instead|correction|change|switch|update|sua lai|doi lai|doi|chuyen)\b/;
function changeSchedule(words:string,roles:Role[]):boolean {
  const m = words.match(/\b(?:change|switch|doi|chuyen|sua lai)\b.*?\b(full time|part time|weekends?|cuoi tuan)\s+(?:to|into|thanh|sang|qua)\s+(full time|part time|weekends?|cuoi tuan)\b/);
  if (!m) return false;
  const schedule = (value:string) => value === 'full time' ? 'full-time' : value === 'part time' ? 'part-time' : 'weekends';
  const before = schedule(m[1]), after = schedule(m[2]);
  const matches = roles.filter(r => r.schedule === before);
  if (matches.length !== 1 || before === after) return false;
  matches[0].schedule = after;
  return true;
}
export function collectIntake(turns:string[], intent:string, goalsFor:(s:string)=>string[], isPrivate:(s:string)=>boolean):Intake {
  let state:Intake={roles:[]}; let active=false;
  for(const t of turns){
    state.corrected = false;
    const goals=goalsFor(t);
    if(goals.length&&(goals.length!==1||goals[0]!==intent)){active=false;state={roles:[]};continue;}
    if(goals.length===1)active=true;
    if(!active||isPrivate(t))continue;
    const words=fold(t);
    if(intent==='hire' && correctionRequest.test(words)) {
      state.corrected=changeSchedule(words,state.roles);
      continue;
    }
    const sensitiveOrNegation=/\b(don t|do not|not|khong|huy|cancel|forget|instead|rather than|actually|correction|change|sua lai|doi lai)\b/.test(words);
    if(sensitiveOrNegation)continue;
    const roles=intent==='hire'?rolesIn(t):[];
    const money=(intent==='buy'||intent==='sell')?budgetIn(t):undefined;
    const pay=intent==='hire'?payIn(t):undefined;
    const salonType=(intent==='buy'||intent==='sell')?types(t):undefined;
    // A standalone specialty, count, schedule, or budget is never a place.
    const city=cityIn(t,!goals.length&&!state.city&&!roles.length&&!money&&!pay&&!salonType&&!Object.values(services).some(v=>v[2].test(words))&&!Object.values(schedules).some(v=>v[2].test(words)));
    if(city)state.city=city;
    if(salonType)state.salonType=salonType;
    if(money)state.money=money;
    if(pay)state.pay=pay;
    if(roles.length){
      // Preserve independent roles, but repeated same specialty/schedule is not additive.
      for(const role of roles){const i=state.roles.findIndex(r=>r.specialty===role.specialty&&r.schedule===role.schedule);if(i<0)state.roles.push(role);else state.roles[i]=role;}
    }
    if(intent==='find')state.prefs=preferences(t,state.prefs)??state.prefs;
  }
  return state;
}
const roleVi:Record<string,string>={pedicure:'thợ làm chân',acrylic:'thợ bột',gel:'thợ gel',hair:'thợ tóc',lash:'thợ nối mi',barber:'thợ barber',nail:'thợ nail',skincare:'thợ chăm sóc da',massage:'thợ massage',makeup:'thợ trang điểm',manager:'quản lý',receptionist:'lễ tân','beauty technician':'thợ làm đẹp'};
const roleEn:Record<string,string>={pedicure:'pedicure specialist',acrylic:'acrylic technician',gel:'gel technician',hair:'hair stylist',lash:'lash artist',barber:'barber',nail:'nail technician',skincare:'esthetician',massage:'massage therapist',makeup:'makeup artist',manager:'manager',receptionist:'receptionist','beauty technician':'beauty technician'};
const scheduleVi:Record<string,string>={'full-time':'full-time','part-time':'part-time',weekends:'cuối tuần'};
export function roleSummary(roles:Role[],vi:boolean){
  return roles.map(r=>vi?`${r.count} ${roleVi[r.specialty] ?? r.specialty}${r.schedule?' ('+scheduleVi[r.schedule]+')':''}`:`${r.count} ${roleEn[r.specialty]??r.specialty}${r.count===1?'':'s'}${r.schedule?' ('+r.schedule+')':''}`).join(vi?' và ':', ');
}
export function guidance(intent:string,state:Intake,vi:boolean):string|undefined {
  const {city,roles,money,pay,salonType,prefs}=state;
  if(intent==='hire'){
    const summary=roleSummary(roles,vi);
    if(roles.length&&!city)return vi?`Dạ, em hiểu mình cần ${summary}. Tiệm ở thành phố nào vậy?`:`Got it: ${summary}. What city is your salon in?`;
    if(city&&!roles.length)return vi?`Tiệm ở ${city} nha. Mình cần mấy thợ, chuyên làm gì và lịch thế nào?`:`Got it, ${city}. How many people, what specialties, and which schedules?`;
    if(city&&roles.length&&pay)return vi?`Em ghi nhận ${summary} ở ${city}, mức mình nêu là ${pay}. Mình muốn em soạn bản nháp để xem lại không? Chưa lưu hay đăng nha.`:`So far: ${summary} in ${city}, stated pay ${pay}. Would you like a draft to review? Nothing has been saved or posted.`;
    if(city&&roles.length)return vi?`Em ghi nhận ${summary} ở ${city}. Mình có muốn ghi thêm mức lương hoặc phần trăm không? Chưa lưu hay đăng tin nha.`:`So far: ${summary} in ${city}. Would you like to include pay or commission? Nothing has been saved or posted.`;
  }
  if(intent==='buy'){
    if(!city&&money)return vi?`Tầm giá mình nói là ${money}. Mình muốn mua tiệm ở khu vực nào?`:`Your stated budget is ${money}. Which area are you considering?`;
    if(city&&!money)return vi?`Mình muốn mua tiệm ở ${city} nha. Tầm giá dự tính bao nhiêu?`:`You're looking in ${city}. What price range works for you?`;
    if(city&&money)return vi?`Mình tìm ${salonType?'tiệm '+salonType:'tiệm'} ở ${city}, tầm ${money} nha. Em chưa kiểm tra các tin thật trong bản thử này; mình mở trang mua tiệm, rồi xác nhận giá, hợp đồng thuê và thông tin trực tiếp với chủ tiệm.`:`You're looking for ${salonType?'a '+salonType+' salon':'a salon'} in ${city}, with a stated budget of ${money}. This beta hasn’t checked live inventory; open the salon listings and verify price and lease details with the seller.`;
  }
  if(intent==='find'&&prefs){
    const skill=prefs.service?services[prefs.service][vi?1:0]:undefined;
    const shift=prefs.schedule?schedules[prefs.schedule][vi?1:0]:undefined;
    const location=city??prefs.city;
    if(location&&!skill)return vi?`Mình tìm việc ở ${location} nha. Anh/chị chuyên làm dịch vụ gì?`:`Got it, ${location}. What beauty services do you specialize in?`;
    if(skill&&!location)return vi?`Mình chuyên ${skill}${shift?', muốn làm '+shift:''}. Anh/chị muốn tìm ở thành phố nào?`:`You specialize in ${skill}${shift?', looking for '+shift:''}. Which city works for you?`;
    if(location&&skill)return vi?`Mình muốn tìm việc ${skill} ở ${location}${shift?', lịch '+shift:''}. Em chưa kiểm tra tin thật trong bản thử này; mình có thể mở trang việc làm để xem.`:`You're looking for ${skill} work in ${location}${shift?', '+shift:''}. I haven't checked live openings in this beta; open the jobs page to browse.`;
  }
}

