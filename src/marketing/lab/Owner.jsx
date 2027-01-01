import {validRole,demoPhoneReply} from './phone-handoff.mjs'
import {PILOT_CONSENT_VERSION} from './sales-pilot.mjs'
import {demoCallback,preferenceLabel} from './callback-preference.mjs'
import CallbackOptions from './CallbackOptions'
import {mountIntake} from './intake-ui.mjs'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {browserKey} from './prelaunch-key.mjs'
import {schedules,validDetails,demoReply} from './owner-flow.mjs'
import './owner.css'

const ticket=location.hash.slice(1)
const demoMode=!ticket?new URLSearchParams(location.search).get('demo'):null
const phoneMode=ticket.startsWith('phone.')||demoMode==='phone'
const demo=demoMode==='1'||demoMode==='phone'
if(ticket)history.replaceState(null,'',location.pathname)
async function reply(kind,details={},lang='en'){
  const callback=['read','request','cancel'].includes(kind)
  if(demo)return phoneMode?demoPhoneReply(kind,details,validDetails):demoReply(kind,details)
  if(phoneMode){
    if(!/^phone\.[0-9a-f]{64}$/.test(ticket)||!['read','confirm','decline'].includes(kind))return null
    const res=await fetch('https://zuzjpgmmszztlcstulgd.supabase.co/rest/v1/rpc/emvi_phone_owner_review',{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),headers:{apikey:browserKey,Authorization:'Bearer '+browserKey,'Content-Type':'application/json'},body:JSON.stringify({ticket:ticket.slice(6),kind,details})})
    if(!res.ok)throw Error()
    return res.json()
  }
  if(!/^[0-9a-f]{64}$/.test(ticket))return null
  const res=await fetch('https://zuzjpgmmszztlcstulgd.supabase.co/rest/v1/rpc/'+(kind==='audio'?'emvi_owner_intake_audio':callback?'emvi_callback_reply':'emvi_owner_reply'),{
    method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
    headers:{apikey:browserKey,Authorization:'Bearer '+browserKey,'Content-Type':'application/json'},
    body:JSON.stringify(kind==='audio'?{ticket}:callback?{ticket,kind,lang}:{ticket,kind,details})})
  if(!res.ok)throw Error()
  return res.json()
}
async function pilotReply(operation,lang,agreed=false,pref=null){
  if(demo)return null
  if(!/^[0-9a-f]{64}$/.test(ticket))return null
  const res=await fetch('https://zuzjpgmmszztlcstulgd.supabase.co/rest/v1/rpc/emvi_sales_owner',{
    method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
    headers:{apikey:browserKey,Authorization:'Bearer '+browserKey,'Content-Type':'application/json'},
    body:JSON.stringify({ticket,operation,lang,consent_version:PILOT_CONSENT_VERSION,agreed,preference:pref?.preference??null,preferred_at:pref?.preferred_at??null,time_zone:pref?.time_zone??null})})
  if(!res.ok)throw Error('Unavailable')
  return res.json()
}
function OwnerInterview({clips,vi,apply}){
  const host=useRef(null)
  useEffect(()=>mountIntake(host.current,clips,apply,vi),[clips])
  return <div ref={host}/>
}
function Owner(){
  const [clips,setClips]=useState(null)
  const [pilot,setPilot]=useState(null)
  const [vi,lang]=useState(navigator.language.startsWith('vi'))
  const t=(a,b)=>vi?b:a
  const [lead,setLead]=useState(null),[step,go]=useState('load'),[busy,wait]=useState(false),[failed,fail]=useState(false)
  const [fields,update]=useState({schedule:'',city:'',pay:'',note:'',...(phoneMode?{role:''}:{})}),[consent,agree]=useState(false)
  function next(s){go(s);agree(false);fail(false);window.scrollTo(0,0)}
  async function run(kind){
    if(busy)return
    wait(true);fail(false)
    try{
      const result=await reply(kind,{...fields,consent},vi?'vi':'en')
      if(!result)return next('invalid')
      if(kind==='audio'){
        if(!Array.isArray(result)||result.length!==12)throw Error()
        setClips(result);next('interview')
      }else if(kind==='read'){
        setLead(result);update(phoneMode?{role:result.role,schedule:result.schedule,city:result.city,pay:result.pay,note:result.note}:{...fields,city:result.city.includes('Confirm branch')?'':result.city});next(phoneMode?'edit':'start')
      }else if(kind==='request'||kind==='cancel'){
        setLead({...lead,...result});next('start')
      }else next(result.stage)
    }catch{fail(true)}finally{wait(false)}
  }
  useEffect(()=>{run('read')},[])
  useEffect(()=>{if(step==='start'&&demo){setPilot(old=>demoCallback(old,'read'));return}if(step==='start'&&!phoneMode){let active=true;pilotReply('read',vi?'vi':'en').then(result=>{if(active)setPilot(result)}).catch(()=>{if(active)setPilot(null)});return ()=>{active=false}}},[step,vi])
  async function runPilot(operation,pref=null){
    if(busy)return
    wait(true);fail(false)
    try{
      const confirmed=operation==='request'||operation==='reschedule'
      const result=demo?demoCallback(pilot,operation,pref,confirmed):await pilotReply(operation,vi?'vi':'en',confirmed,pref)
      if(!result)throw Error()
      setPilot(result);next('start')
    }catch{fail(true)}finally{wait(false)}
  }
  const field=(key,label,tip)=><label>{label}<input type="text" placeholder={tip} maxLength={key==='note'?260:80} value={fields[key]} onChange={e=>update({...fields,[key]:e.target.value})}/></label>
  const action=(label,fn,disabled=false,plain=false)=><button disabled={busy||disabled} className={plain?'plain':''} onClick={fn}>{label}</button>
  return <main lang={vi?'vi':'en'}>
    <header><strong>Emvi<span>.App</span></strong><button className="lang" disabled={busy||step==='interview'} onClick={()=>{agree(false);lang(!vi)}}>{t('Tiếng Việt','English')}</button></header>
    <aside>{demo?t('Demo · Nothing is saved','Bản thử · Không lưu dữ liệu'):t('Private preview · No public post','Bản xem trước · Không đăng công khai')}</aside>
    {lead&&<section><small>{t('YOUR SALON','TIỆM CỦA BẠN')}</small><h2>{lead.business}</h2>
      <div>{fields.city||lead.city} · {phoneMode?fields.role:vi&&lead.role.toLowerCase()==='nail technician'?'Thợ nail':lead.role}</div>
      {['review','active'].includes(step)&&<><hr/><b>{schedules[fields.schedule][vi?1:0]}</b>{fields.pay&&<p className="pay">{fields.pay}</p>}{fields.note&&<p>{fields.note}</p>}</>}
    </section>}
    {step==='load'&&!failed&&<p role="status">{t('Opening…','Đang mở…')}</p>}
    {step==='interview'&&<>
      <OwnerInterview clips={clips} vi={vi} apply={(draft,vietnamese)=>{
        lang(vietnamese);update(draft);setClips(null);next('edit')
      }}/>
      {action(t('Return to invitation','Trở về lời mời'),()=>{setClips(null);next('start')},false,true)}
    </>}
    {step==='start'&&<>
      <h1>{t('Still hiring?','Tiệm mình còn cần thợ không?')}</h1>
      <p>{t('Review a free 30-day listing. No card or subscription.','Xem thử tin tuyển thợ miễn phí trong 30 ngày. Không cần thẻ, không tự gia hạn.')}</p>
      {action(t('Yes, review my listing','Còn, xem tin của tiệm'),()=>next('edit'))}
      {!demo&&!phoneMode&&action(t('Fill with Sunshine’s voice','Điền tin cùng Sunshine'),()=>run('audio'),false,true)}
      {action(t('No, we’re all set','Tiệm đã đủ thợ'),()=>next('declining'),false,true)}
      {!phoneMode&&(lead.callback==='requested'?<>
        <p role="status">{t('One human callback requested. Confirming or declining this listing cancels the request.','Đã xin gọi lại một lần. Khi xác nhận hoặc từ chối tin, yêu cầu sẽ tự hủy.')}</p>
        {action(t('Cancel callback','Hủy yêu cầu gọi lại'),()=>run('cancel'),false,true)}
      </>:lead.callback?<p>{t('Callback request closed.','Yêu cầu gọi lại đã đóng.')}</p>:
        !['requested','approved'].includes(pilot?.state)&&action(t('Need help? Ask for a person to call','Cần giúp? Nhờ nhân viên gọi lại'),()=>next('help'),false,true))}
      {pilot?.state==='available'&&lead.callback!=='requested'&&action(t('Talk to Sunshine — choose a callback time','Nói chuyện với Sunshine — chọn giờ gọi lại'),()=>next('ai-help'),false,true)}
      {['requested','approved'].includes(pilot?.state)&&<>
        <p role="status">{demo?t('Demo preference only; nothing saved.','Chỉ là giờ thử; không lưu dữ liệu.'):t('Callback preference recorded. No call has been scheduled.','Đã ghi nhận giờ mong muốn. Chưa xác nhận lịch gọi.')}</p>
        <p><b>{preferenceLabel(pilot,vi)}</b></p>
        {pilot.state==='requested'&&action(t('Change preferred time','Đổi giờ mong muốn'),()=>next('ai-reschedule'),false,true)}
        {action(t('Withdraw AI callback request','Hủy yêu cầu AI gọi lại'),()=>runPilot('withdraw'),false,true)}
      </>}
      {pilot?.state==='closed'&&<p>{t('AI pilot request closed.','Yêu cầu thử AI gọi lại đã đóng.')}</p>}
      <p>{t('Wrong salon? Close this page without answering.','Không phải tiệm của bạn? Đóng trang này, không cần trả lời.')}</p></>}
    {['ai-help','ai-reschedule'].includes(step)&&<CallbackOptions key={step} vi={vi} busy={busy} until={lead?.until} reschedule={step==='ai-reschedule'} onBack={()=>next('start')} onSubmit={pref=>runPilot(step==='ai-reschedule'?'reschedule':'request',pref)}/>}
    {step==='help'&&<>
      <h1>{t('Talk to a person','Nhờ nhân viên gọi lại')}</h1>
      <p>{t('If this invitation came by phone or text, request one call from the EmviApp team at that same number about this job. No automated calls or advertising.','Nếu nhận lời mời qua điện thoại hoặc tin nhắn, anh chị có thể nhờ nhân viên EmviApp gọi lại một lần vào số đó về tin này. Không gọi tự động hay quảng cáo.')}</p>
      {lead.until&&<p>{t('Request expires by ','Yêu cầu hết hạn chậm nhất vào ')}{new Date(lead.until).toLocaleString()}</p>}
      <label className="check"><input type="checkbox" disabled={busy} checked={consent} onChange={e=>agree(e.target.checked)}/>{t('I control that number and request one call in English.','Tôi sử dụng số này và muốn được gọi lại một lần bằng tiếng Việt.')}</label>
      {action(t('Request a callback','Nhờ gọi lại'),()=>run('request'),!consent)}
      {action(t('Back','Quay lại'),()=>next('start'),false,true)}
    </>}
    {step==='edit'&&<>
      <h1>{phoneMode?t('Review Sunshine’s hiring draft','Xem bản nháp Sunshine vừa soạn'):t('What works for your salon?','Tiệm mình cần ca nào?')}</h1>
      {phoneMode&&<p>{t('Your conversation is already filled in. Edit any position, headcount or schedule before confirming.','Thông tin mình vừa trao đổi đã được điền sẵn. Sửa vị trí, số thợ hoặc lịch làm nếu cần trước khi xác nhận nha.')}</p>}
      {phoneMode&&field('role',t('Positions and headcount','Vị trí và số thợ'),t('Nail technician','Thợ nail'))}
      <div className="choices">{Object.entries(schedules).map(([k,v])=><button key={k} aria-pressed={fields.schedule===k} onClick={()=>update({...fields,schedule:k})}>{v[vi?1:0]}</button>)}</div>
      {field('city',t('City and state','Thành phố và tiểu bang'),'San Jose, CA')}
      {field('pay',t('Pay · optional','Lương · tùy chọn'),t('Example $25/hour','Ví dụ $25/giờ'))}
      {field('note',t('One detail · optional','Ghi chú · tùy chọn'),t('Skills or days needed','Tay nghề hoặc ngày cần làm'))}
      <p>{t('Choose a schedule and enter a city. Leave out links and contact information.','Chọn ca làm và điền thành phố. Không ghi đường dẫn hay thông tin liên lạc.')}</p>
      {action(t('Preview listing','Xem trước tin'),()=>next('review'),!validDetails(fields)||(phoneMode&&!validRole(fields.role)))}
      {action(t('Back','Quay lại'),()=>next('start'),false,true)}</>}
    {step==='review'&&<>
      <h1>{t('Ready to confirm?','Thông tin đúng chưa?')}</h1>
      <label className="check"><input disabled={busy} type="checkbox" checked={consent} onChange={e=>agree(e.target.checked)}/>{t('I can hire for this salon. This job is open and I approve these details for a private test.','Tôi có quyền tuyển thợ cho tiệm này. Tiệm còn cần thợ và tôi đồng ý dùng thông tin trên cho bản thử riêng tư.')}</label>
      {action(phoneMode?t('Confirm my private draft','Xác nhận bản nháp'):t('Activate free preview · $0','Kích hoạt bản thử · $0'),()=>run('confirm'),!consent)}
      {action(t('Edit details','Chỉnh sửa'),()=>next('edit'),false,true)}</>}
    {step==='declining'&&<><h1>{t('Close this invitation?','Đóng lời mời này?')}</h1>
      {action(t('Yes, we’re no longer hiring','Đúng, tiệm đã đủ thợ'),()=>run('decline'))}
      {action(t('Go back','Quay lại'),()=>next('start'),false,true)}</>}
    {step==='invalid'&&<><h1>{t('Link unavailable','Không mở được liên kết')}</h1><p>{t('Reopen the original invitation. It may have expired, been used or been paused. Ask the sender to check its status.','Mở lại lời mời ban đầu. Liên kết có thể đã hết hạn, đã dùng hoặc tạm dừng. Nhờ người gửi kiểm tra lại.')}</p></>}
    {step==='active'&&<><h1>{phoneMode?t('Draft confirmed','Đã xác nhận bản nháp'):t('Free preview activated','Đã kích hoạt bản thử miễn phí')}</h1><p>{phoneMode?t('Thank you. This is a private confirmation for EmviApp review. Nothing was published or charged.','Cảm ơn anh chị. Đây là xác nhận riêng để EmviApp kiểm tra. Chưa đăng công khai hay tính phí.'):t('Private for 30 days. No charge, public listing or automatic renewal.','Bản thử riêng tư trong 30 ngày. Không tính phí, không đăng công khai, không tự gia hạn.')}</p></>}
    {step==='declined'&&<h1>{t('Invitation closed. Thank you!','Đã đóng lời mời. Cảm ơn bạn!')}</h1>}
    {busy&&step!=='load'&&<p role="status">{t('Checking…','Đang kiểm tra…')}</p>}
    {failed&&<p role="alert">{t('Couldn’t confirm the result. Retry or check with the sender.','Chưa xác nhận được kết quả. Thử lại hoặc hỏi người gửi.')}</p>}
    {failed&&step==='load'&&action(t('Retry','Thử lại'),()=>run('read'))}
    {demo&&['declined','active'].includes(step)&&action(t('Try again','Thử lại'),()=>location.reload())}
  </main>
}
createRoot(document.getElementById('root')).render(<Owner/>)

