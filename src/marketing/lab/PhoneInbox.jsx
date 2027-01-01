import PhoneHandoff from './PhoneHandoff'
import React,{useState} from 'react'
import {schedules} from './owner-flow.mjs'

const button='min-h-11 rounded-xl border px-3 text-sm disabled:opacity-50'

function Review({draft:d,busy,finish}){
  const dialog=React.useRef(null)
  const [vi,language]=useState(true)
  const [checks,setChecks]=useState([])
  const t=(en,vn)=>vi?vn:en
  const rows=[
    [t('Salon','Tên tiệm'),d.salon],
    [t('Location','Địa điểm'),d.city],
    [t('Positions and headcount','Vị trí và số người'),d.role],
    [t('Schedule','Lịch làm'),d.schedule==='both'?t('Full-time / part-time','Toàn thời gian / bán thời gian'):schedules[d.schedule]?.[vi?1:0]],
    [t('Details by role','Chi tiết từng vị trí'),d.note],
    [t('Pay','Lương'),d.pay]
  ]
  const steps=[
    t('I verified who can hire for this salon.','Tôi đã kiểm tra quyền tuyển người của người gọi.'),
    t('I checked the name, location, roles and headcounts with them.','Tôi đã đối chiếu tên tiệm, địa điểm, vị trí và số người với bên tuyển dụng.'),
    t('We checked each schedule and any pay details.','Hai bên đã kiểm tra lịch làm và tiền lương nếu có.')
  ]
  return <>
    <button type="button" className={button} disabled={busy} onClick={()=>{setChecks([]);dialog.current.showModal()}}>Review together · Kiểm tra tin</button>
    <dialog ref={dialog} aria-label={t('Private review','Kiểm tra bản nháp')} lang={vi?'vi':'en'}
      className="m-auto max-h-[90dvh] w-[94vw] max-w-md overflow-y-auto rounded-2xl border bg-background p-5 text-foreground shadow-xl backdrop:bg-foreground/70">
      <div className="flex items-center justify-between gap-2">
        <strong>{t('Private draft','Bản nháp riêng')}</strong>
        <button type="button" className={button} onClick={()=>language(!vi)}>{vi?'English':'Tiếng Việt'}</button>
      </div>
      <p className="my-3 text-sm">{t('Founder review only. Nothing will be posted or sent.','Chỉ để người sáng lập kiểm tra. Tin sẽ không được đăng hay gửi đi.')}</p>
      <dl className="divide-y rounded-xl border px-3">{rows.map(([label,value])=>
        <div key={label} className="py-2"><dt className="text-xs font-medium text-muted-foreground">{label}</dt>
          <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{value||t('Not provided','Chưa cung cấp')}</dd></div>)}</dl>
      <fieldset className="my-4 space-y-2"><legend className="font-semibold">{t('Founder checklist','Người sáng lập xác nhận')}</legend>
        {steps.map((step,i)=><label key={i} className="flex min-h-11 items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={!!checks[i]}
            onChange={e=>setChecks({...checks,[i]:e.target.checked})}/>{step}</label>)}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={()=>dialog.current.close()}>{t('Keep pending','Để kiểm tra sau')}</button>
        <button type="button" className={button+' bg-primary text-primary-foreground'} disabled={busy||!steps.every((_,i)=>checks[i])}
          onClick={()=>{dialog.current.close();finish()}}>{t('Mark reviewed','Đã kiểm tra')}</button>
      </div>
    </dialog>
  </>
}

export default function PhoneInbox(props){
  return <Inbox key={props.epoch} {...props}/>
}
function Inbox({client,epoch}){
  const [items,set]=useState(null),[busy,wait]=useState(false),[error,fail]=useState(false)
  async function load(id=null,decision='list'){
    if(busy||decision==='discarded'&&!window.confirm('Erase this draft?'))return
    wait(true);fail(false)
    try{
      const r=await client.phoneInbox(epoch,id,decision)
      if(r.error||!Array.isArray(r.data))throw Error()
      set(r.data)
    }catch{set(null);fail(true)}finally{wait(false)}
  }
  const style='min-h-11 rounded-xl border px-3 text-sm disabled:opacity-50'
  return <details className="space-y-3 rounded-xl border bg-background p-4">
    <summary className="cursor-pointer font-medium">Sunshine · Phone job drafts</summary>
    <p className="text-sm">Private only. Verify hiring authority, pay and spelling before marking reviewed. No listing will go live.</p>
    <button className={style} disabled={busy} onClick={()=>load()}>{busy?'Loading…':'Refresh phone drafts'}</button>
    {error&&<p role="alert">Unavailable. Check founder access and refresh.</p>}
    {items?.length===0&&<p>No phone drafts yet.</p>}
    {items?.map(({id,submitted,receipt,draft:d,state})=><article key={id} className="space-y-2 rounded-xl border p-4 [overflow-wrap:anywhere]">
      <small>{new Date(submitted).toLocaleString()} · {state}</small>
      <h4 className="font-semibold">{d.salon} · {d.city}</h4>
      <p>{d.role} · {schedules[d.schedule].join(' / ')}</p>
      <p>{d.pay||'Pay not supplied'}</p><p>{d.note}</p>
      <small className="block">Retell reference · {receipt}</small>
      {state==='pending'&&<div className="flex flex-wrap gap-2">
        <Review draft={d} busy={busy} finish={()=>load(id,'reviewed')}/>
        <button className={style} disabled={busy} onClick={()=>load(id,'discarded')}>Discard</button>
      </div>}
    </article>)}
  </details>
}

