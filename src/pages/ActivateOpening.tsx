import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import Layout from '@/components/layout/Layout'
import { JobCard } from '@/components/jobs/JobCard'
import { useLanguagePreference } from '@/hooks/useLanguagePreference'
import { useAuth } from '@/context/auth'
import { supabase } from '@/integrations/supabase/client'
import { hiringLink } from '@/lib/jobs/visitor'

type Invite = {id:string; salon:string; city:string; role:string; summary:string; job:string|null; mine:boolean}
type Desk = {operator:boolean; report?:{published:number;open:number;applications:number;hired:number}; items:Invite[]}
type Action = 'publish'|'decline'|'issue'|'pause'|'revoke'
type Run = (op:Action, payload:Record<string,unknown>)=>Promise<boolean>
const primary='block text-center w-full min-h-12 rounded-xl bg-violet-700 text-white font-semibold px-4 py-3 disabled:opacity-50'
const secondary='block text-center w-full min-h-12 rounded-xl border px-4 py-3 font-medium'
const field='block w-full rounded-xl border p-3 text-base mt-1 bg-background font-normal'
const panel='space-y-4 rounded-2xl border bg-background p-4 sm:p-6 shadow-sm [overflow-wrap:anywhere]'

async function rpc(op:Action|'list',payload:Record<string,unknown>={}) {
  // The staged RPC isn't in the generated production types yet.
  const {data,error}=await supabase.rpc('marketplace_activation' as never,{op,payload} as never)
  if(error || !data) throw new Error(error?.message || 'unavailable')
  return data as unknown as Desk & {job?:string}
}

function Review({item,run,vi}:{item:Invite;run:Run;vi:boolean}) {
  const [summary,edit]=useState(item.summary)
  const [pay,price]=useState('')
  const [consent,agree]=useState(false)
  if(item.job) return <div className={panel}>
    <h2 className="text-xl font-semibold">{item.salon} · {item.role}</h2>
    <Link className={primary} to={'/jobs/'+item.job}>{vi?'Xem tin đã đăng':'View posted job'}</Link>
    <Link className={secondary} to="/my-jobs">{vi?'Quản lý tin':'Manage my jobs'}</Link>
  </div>
  if(!item.mine) return <div className={panel}>
    <p>{item.salon} · {item.city} · {item.role}</p>
    <button className={secondary} onClick={()=>{if(window.confirm('Cancel this invitation?')) void run('revoke',{id:item.id})}}>Revoke invitation</button>
  </div>
  return <form className={panel} onSubmit={e=>{
    e.preventDefault()
    if(consent) void run('publish',{id:item.id,summary,pay,consent:'public-free-30-v1'})
  }}>
    <JobCard preview job={{id:'preview',title:item.role,location:item.city,category:'Nail Tech',
      description:summary,compensation_details:pay,metadata:{salon_name:item.salon}}}/>
    <p className="font-semibold">{item.salon} · {item.city}</p>
    <label className="block font-medium">{vi?'Nội dung tuyển thợ':'Job description'}
      <textarea className={field} required minLength={10} maxLength={1500} rows={4} value={summary}
        onChange={e=>{edit(e.target.value);agree(false)}}/></label>
    <label className="block font-medium">{vi?'Lương hoặc ăn chia (nếu có)':'Pay or commission (optional)'}
      <input className={field} maxLength={120} value={pay} onChange={e=>{price(e.target.value);agree(false)}}/></label>
    <p className="text-sm">{vi?'Thông tin trên sẽ hiện công khai. Đừng ghi thông tin riêng tư. Nếu sai tên tiệm, địa điểm hay vị trí, hãy xin thư mời mới.':'These details will be public. Leave out private information. Ask for a new invitation if the salon, location or role is wrong.'}</p>
    <label className="flex gap-3 rounded-xl bg-violet-50 p-3 text-slate-900">
      <input className="size-6 shrink-0" type="checkbox" required checked={consent} onChange={e=>agree(e.target.checked)}/>
      {vi?'Tôi có quyền tuyển thợ cho tiệm. Tiệm vẫn đang tuyển và tôi đồng ý đăng tin này công khai trên EmviApp miễn phí trong 30 ngày.':'I’m authorized to hire for this salon. This job is open and I agree to post it publicly on EmviApp for free for 30 days.'}
    </label>
    <button className={primary} disabled={!consent||summary.trim().length<10}>{vi?'Đăng tin miễn phí':'Publish free listing'}</button>
    <button type="button" className={secondary} onClick={()=>{
      if(window.confirm(vi?'Từ chối lời mời này?':'Decline this invitation?')) void run('decline',{id:item.id})
    }}>{vi?'Không đăng tin':'Decline invitation'}</button>
  </form>
}

function Operator({run}:{run:Run}) {
  return <form className={panel} onSubmit={async e=>{
    e.preventDefault()
    const form=e.currentTarget
    const fields=Object.fromEntries(new FormData(form))
    if(await run('issue',{...fields,verified:true})) form.reset()
  }}>
    <h2 className="text-xl font-semibold">Prepare a nail job invitation</h2>
    <p>Use a current, independently checked lead. Write an original summary. Only the confirmed recipient can post.</p>
    <details>
      <summary className="cursor-pointer py-3">Paste a saved discovery draft</summary>
      <input className={field} placeholder="Paste the three copied fields" aria-label="Paste discovery draft" onPaste={e=>{
        e.preventDefault()
        const form=e.currentTarget.form!
        const raw=e.clipboardData.getData('text/plain')
        try {
          const draft=JSON.parse(raw)
          const keys=['salon','city','role']
          if(!keys.every(k=>typeof draft[k]==='string'&&draft[k].length<=120)) throw Error()
          form.reset()
          for(const k of keys) (form.elements.namedItem(k) as HTMLInputElement).value=draft[k]
          e.currentTarget.placeholder='Draft loaded. Check the fields below.'
        } catch {e.currentTarget.placeholder='Invalid draft. Copy again.'}
      }}/>
    </details>
    {[['salon','Salon'],['city','City and state'],['role','Nail position'],['email','Verified owner email']].map(([name,label])=>
      <label key={name} className="block">{label}<input className={field} name={name} required type={name==='email'?'email':'text'} maxLength={name==='email'?254:name==='role'?100:120}/></label>)}
    <label className="block">Summary<textarea className={field} required minLength={10} maxLength={1500} name="summary"/></label>
    <label className="flex gap-3"><input className="size-6 shrink-0" type="checkbox" required/>I verified this recipient’s authority to hire and the opening.</label>
    <button className={primary}>Create invitation · 72 hours</button>
    <p>Share this address privately with the recipient. No automatic messages.</p>
    <input className={field} aria-label="Owner inbox address" readOnly value={window.location.origin+'/activate'} onFocus={e=>e.target.select()}/>
    <button className={secondary} type="button" onClick={()=>{if(window.confirm('Pause all new marketplace activations until an administrator resumes them?')) void run('pause',{})}}>Pause activations</button>
  </form>
}

function Inbox({vi}:{vi:boolean}) {
  const cache=useQueryClient()
  const [desk,set]=useState<Desk>()
  const [busy,wait]=useState(true)
  const [message,say]=useState('')
  const [refresh,reload]=useState(0)
  const failure=(e:unknown)=>{
    const reason=e instanceof Error?e.message:''
    if(reason==='verify_email') return vi?'Vui lòng xác nhận email của bạn.':'Please verify your account email.'
    if(reason==='duplicate') return vi?'Đã có lời mời hoặc tin này.':'An invitation or open listing already exists.'
    if(reason==='paused') return vi?'Tạm ngưng nhận tin mới.':'Activations are paused.'
    return vi?'Chưa xác nhận được. Hãy tải lại để kiểm tra.':'Unable to confirm. Refresh to check the latest status.'
  }
  useEffect(()=>{
    let active=true
    wait(true)
    rpc('list').then(data=>{if(active){set(data);say('')}}).catch(e=>{if(active)say(failure(e))})
      .finally(()=>{if(active)wait(false)})
    return ()=>{active=false}
  },[refresh,vi])
  const run:Run=async(op,payload)=>{
    if(busy) return false
    wait(true)
    try {
      const response=await rpc(op,payload)
      if(op==='pause') {set(undefined);say('Activations paused.')}
      else if(op==='publish'&&response.job) {
        set(old=>old&&({...old,items:old.items.map(i=>i.id===payload.id?{...i,job:response.job!}:i)}))
        void cache.invalidateQueries({queryKey:['visitor-openings']})
        say(vi?'Đã đăng tin miễn phí.':'Posted for free.')
      } else {
        set(await rpc('list'))
        say(op==='issue'?'Invitation ready. Nothing sent.':vi?'Đã đóng lời mời.':'Invitation closed.')
      }
      return true
    } catch(e){say(failure(e));return false}
    finally {wait(false);window.scrollTo(0,0)}
  }
  return <>
    <p role="status">{busy?(vi?'Đang xử lý…':'Working…'):message}</p>
    <fieldset disabled={busy} className="min-w-0 space-y-5">
      {desk?.operator&&desk.report&&<div className={panel}>
        <h2 className="text-xl font-semibold">Invited jobs posted in the past 30 days</h2>
        <p>{desk.report.published} published · {desk.report.open} open · {desk.report.applications} applications · {desk.report.hired} marked hired</p>
        <label className="block">Copy totals for the Founder Communication Center
          <input className={field} readOnly value={JSON.stringify(desk.report)} onFocus={e=>e.target.select()}/>
        </label>
      </div>}
      {desk?.operator&&<Operator run={run}/>}
      {desk?.items.map(item=><Review key={item.id} item={item} run={run} vi={vi}/>)}
      {desk&&!desk.items.length&&<p>{vi?'Không có lời mời. Hãy dùng đúng email được mời.':'No invitations here. Check that you signed in with the invited email.'}</p>}
      <button className={secondary} onClick={()=>reload(n=>n+1)}>{vi?'Tải lại':'Refresh'}</button>
    </fieldset>
  </>
}

export default function ActivateOpening(){
  const {user,loading,isSignedIn}=useAuth()
  const vi=useLanguagePreference()==='vi'
  return <Layout>
    <Helmet><meta name="robots" content="noindex,nofollow"/></Helmet>
    <section className="mx-auto max-w-lg space-y-5 px-4 pb-28 pt-10">
      <h1 className="text-3xl font-semibold">{vi?'Xem lại tin tuyển thợ':'Review your job listing'}</h1>
      <p>{vi?'Miễn phí 30 ngày. Không cần thẻ.':'Free for 30 days. No card required.'}</p>
      {loading?'…':isSignedIn&&user?<Inbox key={user.id} vi={vi}/>:<div className={panel}>
        <p>{vi?'Dùng email nhận lời mời để xem tin trước khi đăng.':'Use your invited email to review the job before posting.'}</p>
        <Link className={primary} to={hiringLink('/signin','/activate')}>{vi?'Đăng nhập':'Sign in'}</Link>
        <Link className={secondary} to={hiringLink('/signup','/activate')}>{vi?'Tạo tài khoản':'Create account'}</Link>
      </div>}
    </section>
  </Layout>
}
