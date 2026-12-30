import {storyAudience} from './story-id.mjs'
import { ideas } from './ideas.mjs'
export const channels = ['facebook','instagram','tiktok','youtube']
export const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date())
export function eligible(j,now=Date.now()){
  return /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(j?.id) &&
    j.status==='active' && j.seed_tag===null && Date.parse(j.created_at)<=now &&
    (j.expires_at ? Date.parse(j.expires_at)>now : Date.parse(j.created_at)>now-30*86400000)
}
export function promote(j){
  if(!eligible(j)) throw Error('Listing unavailable or stale')
  // No free-form contact info, pay, photos or customer names in generated copy.
  return {id:'j'+j.id,topic:'Listing promotion',owner:false,
    en:'Looking for a salon role? Read the job details and check the schedule with the salon.',
    vi:'Đang kiếm việc ở tiệm nail? Xem tin rồi hỏi lại tiệm về ngày giờ làm nha.'}
}
export function link(id,platform,lang){
  const idea=ideas.find(x=>x.id===id)||storyAudience(id)
  if(!channels.includes(platform)||!['vi','en'].includes(lang)||(!idea&&!/^j[a-f0-9-]{36}$/i.test(id))) throw Error('Invalid campaign')
  const path=idea?(idea.owner?'post-job':'jobs'):'jobs/'+id.slice(1)
  return 'https://www.emvi.app/'+path+'?utm_source='+platform+'&utm_medium=organic_social&utm_campaign=sj_v1&utm_content='+id+'_'+lang
}
export function pick(day,records){
  const offset=Math.floor(Date.parse(day)/86400000)
  return [true,false].map(owner=>{
    const pool=ideas.filter(x=>x.owner===owner)
    const ranked=pool.slice(offset%pool.length).concat(pool.slice(0,offset%pool.length))
    // Give untested ideas a turn. Rank tested creative by the audience's outcome.
    function score(x){
      const {visits=0,posts=0,applications=0}=records[x.id]?.metrics||{}
      return visits? (owner?posts:applications)/visits : 2
    }
    return ranked.filter(x=>!records[x.id]?.approved).sort((a,b)=>score(b)-score(a))[0]
  }).filter(Boolean)
}
export function research(jobs){
  const local=jobs.filter(j=>eligible(j)&&/\b(san jose|santa clara|milpitas|sunnyvale|cupertino|fremont|oakland|san francisco)\b/i.test(j.location))
  const counts=new Map()
  for(const j of local){
    for(const [name,re] of [['Gel',/\bgel\b/i],['Pedicure',/pedicure|chân nước/i],['Nail art',/nail art|thợ vẽ/i],['Weekend',/saturday|sunday|weekend|cuối tuần/i]]){
      if(re.test(j.title)) counts.set(name,(counts.get(name)||0)+1)
    }
  }
  return {local,signals:[...counts].sort((a,b)=>b[1]-a[1])}
}
export function checkMetrics(values){
  if(!['visits','signups','posts','applications','hires'].every(k=>Number.isSafeInteger(values[k])&&values[k]>=0)) throw Error('Use whole, nonnegative counts')
  if(values.hires>values.applications) throw Error('Check hires against applications')
  return values
}
export function review(item,record,paused,job){
  if(paused||!record.checked||!record.en?.trim()||!record.vi?.trim()) throw Error('Review both languages and check the facts first.')
  if(item.id.startsWith('j')&&(!record.permission||!eligible(job)||item.id!=='j'+job.id||record.version!==job.updated_at)) throw Error('Recheck the listing and owner permission.')
  return {...record,approved:new Date().toISOString()}
}
export function packet(item,r){
  return ['vi','en'].map(lang=>{
    const cta=lang==='vi'?(item.owner?'Đăng tin tuyển thợ miễn phí trên EmviApp.':'Xem việc trên EmviApp.'):(item.owner?'Post a job free on EmviApp.':'Explore jobs on EmviApp.')
    return [r[lang],cta,link(item.id,r.platform,lang)].join('\n')
  }).join('\n\n')
}
// Only use an already installed on-device model. Never request a download or remote fallback.
export async function rewrite(item,model,signal){
  if(!ideas.includes(item)||await model?.availability()!=='available') throw Error('On-device AI unavailable. Use the bilingual originals or edit manually.')
  const session=await model.create({signal})
  try{
    const result=await session.prompt('Write one short friendly alternate caption in English and Southern Vietnamese for EmviApp. Preserve facts. No added claims, URLs, contact details, testimonials or numbers. Return JSON only with en and vi string keys. Source: '+JSON.stringify(item),{signal})
    const {en,vi}=JSON.parse(result)
    if(![en,vi].every(x=>typeof x==='string'&&x.trim()&&x.length<=500&&!/https?:|@|www\.|\d{5}/i.test(x))||en===vi) throw Error('Invalid draft')
    return {en,vi}
  }finally{session.destroy()}
}
