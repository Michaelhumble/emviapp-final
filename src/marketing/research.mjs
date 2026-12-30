// Only allowlisted topics and aggregate counts pass from listings to the writer.
import {eligible} from './engine.mjs'

const bls='https://www.bls.gov/ooh/personal-care-and-service/manicurists-and-pedicurists.htm'
const onet='https://www.onetonline.org/link/summary/39-5092.00'
export const topics=[
  {key:'weekend',title:'Weekend coverage',match:/\b(weekends?|saturdays?|sundays?)\b|cuối tuần|thứ bảy|chủ nhật/iu,
    url:bls,source:'BLS',fact:'Nail work can include weekends.',
    scene:'Saturday fills up. Sunday is wide open.',vi:'Thứ Bảy kín lịch, Chủ Nhật còn trống.',
    owner:['Which day needs another pair of hands? Name it in the first line of your ad.','Thiếu thợ ngày nào thì ghi ngay đầu tin ngày đó nha.'],
    tech:['Ask which weekend day is required before you plan the drive.','Hỏi tiệm cần mình ngày nào cuối tuần rồi hẵng tính đường đi.'],
    shot:'Show two adjacent days in an empty sample calendar. Highlight Saturday.'},
  {key:'evening',title:'Closing time',match:/\bevenings?\b|closing shift|ca tối|buổi tối/iu,
    url:bls,source:'BLS',fact:'Work hours can extend into evenings.',
    scene:'The sign says closed. A last set is still drying.',vi:'Bảng hiệu tắt rồi mà bộ móng cuối vẫn chưa khô.',
    owner:['When can the team head home? Put the usual finish time in your listing.','Thường mấy giờ thợ về được? Ghi rõ trong tin cho dễ sắp xếp.'],
    tech:['Ask when the last appointment starts and when the shift usually ends.','Hỏi thử khách cuối hẹn mấy giờ, rồi thường mấy giờ mình về được.'],
    shot:'Frame a closing sign and a clock, then cut to a sample shift ending time.'},
  {key:'booking',title:'Booking calls',match:/\b(booking|appointments?|receptionist)\b|đặt hẹn|lấy hẹn/iu,
    url:onet,source:'O*NET',fact:'Scheduling appointments is one reported task.',
    scene:'The phone rings halfway through a French tip.',vi:'Đang sơn đầu móng kiểu Pháp thì điện thoại reo.',
    owner:['Who takes the booking? Tell new techs how your front desk works.','Ai nghe máy lấy hẹn? Nói cho thợ mới biết tiệm mình sắp xếp sao nha.'],
    tech:['Ask who answers the phone while you’re working on a client.','Hỏi thử lúc mình đang làm cho khách thì ai phụ nghe điện thoại.'],
    shot:'Show a practice nail and a ringing phone with the caller display hidden.'},
  {key:'parttime',title:'Part-time schedules',match:/part[ -]?time|bán thời gian/iu,
    url:bls,source:'BLS',fact:'Part-time schedules are common in the occupation.',
    scene:'Two free afternoons. One ad that just says “part time.”',vi:'Mình rảnh hai buổi chiều. Tin chỉ ghi “cần thợ part-time”.',
    owner:['Would the right tech know to call? List the days and hours you need.','Thợ đâu biết có trùng giờ không. Ghi rõ ngày nào, từ mấy giờ tới mấy giờ.'],
    tech:['Send the exact hours you can work and ask which shifts are open.','Nhắn giờ mình làm được rồi hỏi tiệm còn trống ca nào nha.'],
    shot:'Circle two open blocks on a sample weekly schedule.'}
]
export function researchBrief(rows,now=Date.now()){
  const seen=new Set()
  const counts=new Map(topics.map(t=>[t.key,0]))
  for(const row of rows){
    if(!eligible(row,now)||seen.has(row.id)||now-Date.parse(row.created_at)>=30*86400000)continue
    if(!/\b(san jose|santa clara|milpitas|sunnyvale|cupertino|fremont|oakland|san francisco)\b/i.test(row.location))continue
    if(!/\b(nails?|manicurist|pedicurist|pedicure|manicure)\b|làm móng|thợ bột/iu.test([row.category,row.title].join(' ')))continue
    seen.add(row.id)
    for(const t of topics)if(t.match.test(row.title))counts.set(t.key,counts.get(t.key)+1)
  }
  return topics.map(t=>({key:t.key,count:counts.get(t.key),sample:seen.size,asOf:new Date(now).toISOString()}))
    .sort((a,b)=>b.count-a.count)
}

function context(brief){
  const topic=topics.find(t=>t.key===brief.key)
  if(!topic||![brief.sample,brief.count].every(n=>Number.isSafeInteger(n)&&n>=0)||brief.count>brief.sample)
    throw Error('Invalid evidence')
  return topic
}

// An optional on-device analyst selects only a supported topic. Counts always come from code.
export async function recommend(briefs,model,signal){
  if(!briefs.length)throw Error('No topics')
  const choices=briefs.map(b=>({key:context(b).key,mentions:b.count}))
  const shortlist=choices.some(x=>x.mentions)?choices.filter(x=>x.mentions):choices
  return withModel(model,signal,async session=>{
    const result=await session.prompt('Choose one practical nail salon hiring issue to cover. These are title mentions in a limited sample, never proof of demand. Return JSON with only a key from this list. '+JSON.stringify(shortlist),{signal})
    const {key}=JSON.parse(result)
    if(!shortlist.some(x=>x.key===key))throw Error('Unsupported topic')
    return key
  })
}

async function withModel(model,signal,fn){
  signal.throwIfAborted()
  if(typeof model?.availability!=='function'||typeof model?.create!=='function'||await model.availability()!=='available') throw Error('On-device AI unavailable. Choose the guided draft option.')
  const session=await model.create({signal})
  try{
    const result=await fn(session)
    signal.throwIfAborted()
    return result
  } finally {session.destroy()}
}

export async function writeStory(brief,owner,model,signal){
  const t=context(brief)
  const [tip,tipVi]=owner?t.owner:t.tech
  let copy={en:t.scene+' '+tip,vi:t.vi+' '+tipVi}
  if(model!==null){
    copy=await withModel(model,signal,async session=>{
      const prompt='Write one new short social story in English and natural Southern Vietnamese for '+(owner?'salon owners hiring technicians':'nail technicians looking for work')+
        '. Open with an imagined salon moment, then a practical question or tip. No testimonial, statistics, claims about demand, names, contact details, pay, URLs or CTA. JSON only with keys en and vi, each under 230 characters. Topic: '+t.title+'. Background: '+t.fact+' Practical angle: '+tip
      const {en,vi}=JSON.parse(await session.prompt(prompt,{signal}))
      if(![en,vi].every(x=>typeof x==='string'&&x.trim().length>=20&&x.length<=230&&!/[\d@{}<>\\\r\n]|https?:|www\.|\.com\b|guaranteed|bảo đảm/iu.test(x))||
        !/[À-ỹ]/u.test(vi)||en===vi)throw Error('Draft failed checks. Try guided copy.')
      return {en:en.trim(),vi:vi.trim()}
    })
  }
  signal.throwIfAborted()
  return {...copy,owner,topic:t.title,method:model===null?'Guided':'On-device AI',shot:t.shot,
    evidence:{key:t.key,count:brief.count,sample:brief.sample,asOf:brief.asOf,source:t.source,url:t.url,fact:t.fact}}
}
