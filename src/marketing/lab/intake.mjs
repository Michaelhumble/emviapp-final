export const lines=[
  "Dạ, em là Sunshine, trợ lý AI của EmviApp. Tiệm mình còn cần thợ nail không ạ?",
  "Tiệm mình ở thành phố nào, tiểu bang nào vậy anh chị?",
  "Mình cần thợ làm nguyên tuần, bán thời gian, hay ca nào cũng được ạ?",
  "Tiệm mình cần thợ biết làm những gì ạ?",
  "Anh chị muốn ghi mức lương hay tỉ lệ ăn chia không ạ?",
  "Em soạn xong rồi. Anh chị xem lại giúp em nha. Tin này chưa đăng đâu ạ.",
  "Hi, I’m Sunshine, EmviApp’s AI assistant. Are you still hiring a nail technician?",
  "What city and state is your salon in?",
  "Is the opening full time, part time, or flexible?",
  "What skills should the technician have?",
  "Would you like to include pay or commission?",
  "Your draft is ready to review. Nothing has been posted."
]
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim()
export const shifts=[['Full time','Toàn thời gian'],['Part time','Bán thời gian'],['Flexible','Linh hoạt']]
export function answer(step,text){
 const value=text.trim(), n=normalize(value)
 if(/\b(stop|hang up|end call|do not call|don t call|remove me|wrong number|dung goi|ngung goi|ngung lai|ket thuc|nham so|khong goi|dung lai)\b/.test(n))return {end:'stop'}
 if(/\b(human|representative|real person|nguoi that|gap nhan vien)\b/.test(n))return {end:'human'}
 if(!value||value.length>130||/[<>@\n]|https?:|www\.|([0-9][ .()+-]*){10}/i.test(value))return null
 if(step===0){
   if(/^(no\b|nope|not hiring|we re not|khong|het|du tho|da du|tiem da du)|\b(filled|no longer|khong con|het can|du tho|not anymore)\b/.test(n))return {end:'filled'}
   return /^(yes|yeah|yep|we are|con|da con|van con|co|tiem con|tiem minh con|can tho)\b/.test(n)&&!/(not|khong|no)\b/.test(n)?{value:true}:null
 }
 if(step===2){
   if(/\b(not|khong|except)\b/.test(n))return null
   const full=/\b(full ?time|toan thoi gian|nguyen tuan)\b/.test(n)
   const part=/\b(part ?time|ban thoi gian)\b/.test(n)
   const flex=/\b(flexible|both|either|linh hoat|ca nao cung duoc)\b/.test(n)
   return flex||full&&part?{value:2}:full?{value:0}:part?{value:1}:null
 }
 if((step===4||step===1)&&value.length>80)return null
 if(step===4&&/^(yes|co|da co|yep|yeah)$/.test(n))return null
 if(step===4&&/^(skip|no|bo qua|khong|none)$/.test(n))return {value:''}
 if(step<1||step>4||value.length<2||step===1&&!/\p{L}/u.test(value))return null
 return {value}
}
export function draft(a,vi){
 if(a[0]!==true||!a[1]||!shifts[a[2]]||!a[3]||typeof a[4]!=='string')return null
 return [vi?'Cần thợ nail':'Nail technician',a[1],shifts[a[2]][+vi],a[3],a[4]].filter(Boolean).join('\n')
}

export function ownerFields(a){
 if(!draft(a,false))return null
 return {schedule:['full','part','flex'][a[2]],city:a[1],pay:a[4],note:a[3]}
}
