import React,{useState} from 'react'
import {callbackPreference,initialZone,ZONES} from './callback-preference.mjs'
import {consentCopy} from './sales-pilot.mjs'

export default function CallbackOptions({vi,busy,until,onSubmit,onBack,reschedule=false}){
  const t=(en,vn)=>vi?vn:en
  const [choice,setChoice]=useState(''),[local,setLocal]=useState(''),[zone,setZone]=useState(initialZone),[agreed,setAgreed]=useState(false)
  const pref=callbackPreference(choice,local,zone,Date.now(),until)
  const update=(fn,value)=>{fn(value);setAgreed(false)}
  return <>
    <h1>{reschedule?t('Change your preferred call time','Đổi giờ muốn được gọi lại'):t('When should Sunshine call?','Mình muốn Sunshine gọi lúc nào?')}</h1>
    <p>{t('Choose a convenient time for one optional AI callback about your hiring listing. These are preferences, not confirmed appointments. No calls are sent by this private preview.','Chọn giờ thuận tiện để Sunshine AI gọi lại một lần hỗ trợ tin tuyển thợ. Đây là giờ mình mong muốn, chưa phải lịch hẹn đã xác nhận. Bản thử riêng này chưa thực hiện cuộc gọi.')}</p>
    <div className="choices" role="group" aria-label={t('Call preference','Giờ gọi lại')}>
      <button type="button" disabled={busy} aria-pressed={choice==='soon'} onClick={()=>update(setChoice,'soon')}>{t('As soon as available','Gọi sớm khi có thể')}</button>
      <button type="button" disabled={busy} aria-pressed={choice==='schedule'} onClick={()=>update(setChoice,'schedule')}>{t('Choose a date and time','Chọn ngày giờ')}</button>
    </div>
    {choice==='schedule'&&<>
      <label>{t('Preferred date and time','Ngày giờ mong muốn')}<input disabled={busy} type="datetime-local" value={local} onChange={e=>update(setLocal,e.target.value)}/></label>
      <label>{t('Time zone','Múi giờ')}<select disabled={busy} value={zone} onChange={e=>update(setZone,e.target.value)}>{Object.entries(ZONES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      <p>{t('Choose a time at least five minutes from now, within the next seven days and before this invitation expires.','Chọn giờ ít nhất năm phút nữa, trong bảy ngày tới và trước khi lời mời hết hạn.')}</p>
      {local&&!pref&&<p role="alert">{t('Choose another valid time. The selected local time may be unavailable, expired or ambiguous.','Mình chọn giờ khác nha. Giờ vừa chọn có thể không hợp lệ, đã hết hạn hoặc trùng giờ đổi múi giờ.')}</p>}
    </>}
    <label className="check"><input type="checkbox" checked={agreed} disabled={busy||!pref} onChange={e=>setAgreed(e.target.checked)}/>{consentCopy[vi?'vi':'en']}</label>
    <button type="button" disabled={busy||!agreed||!pref} onClick={()=>{const current=callbackPreference(choice,local,zone,Date.now(),until);if(agreed&&current)onSubmit(current)}}>{reschedule?t('Save new preference','Lưu giờ mong muốn mới'):t('Request one callback','Xin gọi lại một lần')}</button>
    <button type="button" className="plain" disabled={busy} onClick={onBack}>{t('Continue online instead','Tiếp tục xem trên web')}</button>
  </>
}
