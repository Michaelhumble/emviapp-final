import {FIXTURES,CONSENT,createJourney,reduce,apply,transcript,readSnapshot,storageKey} from './journey.mjs';
import {ZONES,initialZone,preferenceLabel} from './callback-preference.mjs';
// Mount only inside the signed-in founder view. Nothing is fetched or sent.
export function mountFounderLab(root){
  let disposed=false;
  root.innerHTML='<div class="lab-top"><button type="button" class="secondary compact" id="language">Tiếng Việt</button></div><div class="lab-content" id="app"><p>Loading rehearsal…</p></div>';
  const $=sel=>root.querySelector(sel), app=$('#app');
let journey=null,uiLang='en',busy=false,notice='',choice='soon',local='',zone=initialZone(),agreed=false;
let digest=[];
const now=()=>Date.now();
const tr=(en,vi)=>uiLang==='vi'?vi:en;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,label,style='',disabled=false)=>`<button type="button" id="${id}" class="${style}" ${disabled?'disabled':''}>${esc(label)}</button>`;
function store(){try{localStorage.setItem(storageKey,JSON.stringify(journey))}catch{notice=tr('Device storage is unavailable. This session works until you reload.','Thiết bị chưa lưu được. Mình dùng bản thử tới khi tải lại trang nha.')}}
try{journey=readSnapshot(localStorage.getItem(storageKey),now())}catch{}
journey??=createJourney();
uiLang=journey.language;
function resetForm(){choice='soon';local='';zone=initialZone();agreed=false}
async function redraw(){
  let s;
  try{s=reduce(journey,now());digest=await transcript(journey,now())}
  catch{journey=createJourney(journey.fixture,uiLang);digest=[];notice=tr('The test expired or was invalid. Started a new fictional session.','Bản thử đã hết hạn hoặc không hợp lệ. Em mở phiên thử mới nha.');s=reduce(journey,now());store()}
  if(disposed)return;
  root.lang=uiLang;
  $('#language').textContent=tr('Tiếng Việt','English');
  const waiting=s.callback?.status==='requested'&&!s.expired;
  const inVoice=s.channel==='voice';
  const status=s.expired?tr('Expired — no callback','Đã hết hạn — không gọi'):({
    requested:tr('Requested · not booked','Đã xin gọi lại · chưa hẹn chính thức'),
    in_progress:tr('Simulated voice session','Đang diễn tập cuộc gọi'),
    withdrawn:tr('Withdrawn — no callback','Đã hủy — không gọi'),
    completed:tr('Rehearsal completed','Đã diễn tập xong'),
    blocked:tr('Blocked — no callback','Đã chặn — không gọi')
  }[s.callback?.status]??tr('No callback requested','Chưa xin gọi lại'));
  const latestReview=digest.findLastIndex(x=>x.action==='review');
  const latestDetail=digest.findLastIndex(x=>['start','follow','correction'].includes(x.action));
  const draft=latestReview>=latestDetail&&latestReview>=0?digest[latestReview].draft:undefined;
  const seen=new Set(s.turns.map(x=>x.action));
  const heading=FIXTURES[journey.fixture].label[uiLang==='vi'?1:0];
  const canTalk=!s.founderStopped&&(!inVoice||(s.verified&&!s.wrongRecipient));
  const actions=[
    ['start',tr('Start conversation','Bắt đầu trò chuyện'),s.stage==='new'],
    ['follow',tr('Add another detail','Thêm thông tin'),s.stage!=='new'&&!seen.has('follow')],
    ['correction',tr('Change full-time to part-time','Đổi full-time sang part-time'),journey.fixture==='hire'&&s.stage!=='new'&&!seen.has('correction')],
    ['review',journey.fixture==='find'?tr('Review job search','Xem lại nhu cầu tìm việc'):tr('Review my draft','Xem bản nháp'),s.stage!=='new'],
    ['callback',tr('Ask for a callback','Xin gọi lại'),s.stage!=='new'&&!inVoice],
    ['link',tr('Ask for a text link','Xin gửi link'),s.stage!=='new'],
    ['pay',tr('Ask about payment','Hỏi về thanh toán'),s.stage!=='new']
  ];
  app.innerHTML=`
  <section class="intro"><div><div class="eyebrow">${tr('Private founder rehearsal · fictional customers only','Bản thử riêng cho founder · chỉ dùng dữ liệu giả')}</div>
  <h1>${tr('One Sunshine. One customer journey.','Một Sunshine. Một hành trình khách hàng.')}</h1>
  <p>${tr('Start in chat, rehearse a requested voice callback, and return to the same conversation. Nothing here contacts anyone, posts a job or accepts payment.','Bắt đầu bằng chat, diễn tập cuộc gọi theo yêu cầu, rồi trở lại cùng cuộc trò chuyện. Bản thử không gọi ai, đăng tin hay nhận thanh toán.')}</p></div>
  ${btn('stop',s.founderStopped?tr('Resume rehearsal','Mở lại bản thử'):tr('Stop rehearsal','Dừng bản thử'),'danger')}</section>
  <section class="scenarios" aria-label="${tr('Fictional customer scenarios','Tình huống khách hàng giả')}">${Object.entries(FIXTURES).map(([k,f])=>`<button class="secondary" data-fixture="${k}" aria-pressed="${journey.fixture===k}" ${s.founderStopped?'disabled':''}>${esc(f.label[uiLang==='vi'?1:0])}</button>`).join('')}</section>
  ${notice?`<p class="notice" role="status">${esc(notice)}</p>`:''}
  <div class="layout">
    <section class="panel">
      <h2>${esc(heading)}</h2><div class="sub">${tr('Same fictional customer · same conversation brain','Cùng khách hàng giả · cùng bộ não')}</div>
      <div class="channel"><span data-active="${!inVoice}">${tr('Website chat','Chat trên web')}</span><span data-active="${inVoice}">${tr('Voice simulation','Giả lập cuộc gọi')}</span></div>
      ${s.founderStopped?`<div class="callblock">${tr('Founder rehearsal stop is active. No actions can run.','Đang dừng bản thử. Không thực hiện hành động.')}</div>`:''}
      ${s.wrongRecipient?`<div class="callblock">${tr('Wrong recipient: the voice session ended without disclosing the conversation. Only this founder test screen retains the fictional chat.','Nhầm người: phiên gọi kết thúc, không tiết lộ nội dung. Chỉ màn hình thử của founder giữ lại đoạn chat giả.')}</div>`:''}
      <div class="transcript" id="turns" aria-live="polite">${digest.length?digest.map(x=>`<div class="speech me"><span class="who">${x.channel==='voice'?tr('Simulated customer voice','Giọng khách giả lập'):tr('Customer · chat','Khách · chat')}</span>${esc(x.text)}</div><div class="speech ai"><span class="who">Sunshine</span>${esc(x.reply)}</div>`).join(''):`<div class="empty">${tr('Start with a fictional customer below.','Chọn bắt đầu với khách hàng giả bên dưới nha.')}</div>`}</div>
      <div class="actions">${actions.filter(a=>a[2]).map(([id,label])=>btn('say-'+id,label,id==='start'?'':'secondary',!canTalk)).join('')}</div>
      ${inVoice?btn('return-chat',tr('End simulated call and return to chat','Kết thúc cuộc gọi giả lập và về chat'),'full stop'):''}
      ${draft?`<hr><h3>${tr('Draft for review','Bản nháp để kiểm tra')}</h3><pre class="draft">${esc(draft)}</pre>
       ${btn('approve',s.draftApproved?tr('Approved in rehearsal only','Đã duyệt trong bản thử'):tr('Approve fictional draft','Duyệt bản nháp giả'),'secondary full',s.draftApproved||!s.verified||inVoice||s.founderStopped||s.wrongRecipient)}
       <p class="muted">${tr('No listing is saved or published.','Không lưu hay đăng tin thật.')}</p>`:''}
    </section>
    <aside class="panel">
      <h2>${tr('Customer handoff','Kết nối khách hàng')}</h2>
      <div class="kv"><span>${tr('Identity','Danh tính')}</span><strong>${s.verified?tr('Mock verified','Giả lập đã xác minh'):tr('Not verified','Chưa xác minh')}</strong><span>${tr('Current channel','Kênh hiện tại')}</span><strong>${inVoice?tr('Simulated voice','Gọi giả lập'):tr('Chat','Chat')}</strong><span>${tr('Real calls / texts','Cuộc gọi / SMS thật')}</span><strong>0</strong></div>
      ${!s.verified&&!s.wrongRecipient?btn('verify',tr('Simulate verified owner / customer','Giả lập xác minh khách hàng'),'secondary full stop',s.stage==='new'||s.founderStopped):''}
      <h3>${tr('Callback request','Yêu cầu gọi lại')}</h3><div class="status">${esc(status)}</div>
      ${s.callback?.preference?`<p class="muted">${esc(preferenceLabel(s.callback,uiLang==='vi'))}</p>`:''}
      ${s.channel==='chat'&&s.verified&&!s.founderStopped&&!s.wrongRecipient&&(!s.callback||waiting)?`
        <div class="form">
          <label for="choice">${tr('Preferred timing','Giờ mong muốn')}</label><select id="choice"><option value="soon" ${choice==='soon'?'selected':''}>${tr('As soon as available','Sớm khi có thể')}</option><option value="schedule" ${choice==='schedule'?'selected':''}>${tr('Choose a date and time','Chọn ngày giờ')}</option></select>
          ${choice==='schedule'?`<label for="date">${tr('Date and time','Ngày giờ')}</label><input id="date" type="datetime-local" value="${esc(local)}"><label for="zone">${tr('Time zone','Múi giờ')}</label><select id="zone">${Object.entries(ZONES).map(([k,v])=>`<option value="${k}" ${zone===k?'selected':''}>${esc(v)}</option>`).join('')}</select>`:''}
          <label class="check"><input type="checkbox" id="consent" ${agreed?'checked':''}><span>${tr('I agree to rehearse one requested AI callback. I can withdraw at any time.','Tôi đồng ý diễn tập một cuộc gọi AI theo yêu cầu. Có thể hủy bất cứ lúc nào.')}</span></label>
          ${btn('request',waiting?tr('Save new preference','Lưu giờ mới'):tr('Request callback','Xin gọi lại'),'full',!agreed)}
        </div>`:''}
      ${waiting&&!s.founderStopped?`<div class="actions">${btn('voice',s.callback.preferred_at?tr('Rehearse scheduled time','Diễn tập đúng giờ hẹn'):tr('Simulate voice callback','Giả lập cuộc gọi'))}${btn('wrong',tr('Test wrong recipient','Thử nhầm người'),'secondary')}</div>`:''}
      ${['requested','in_progress'].includes(s.callback?.status)?btn('withdraw',tr('Withdraw callback','Hủy yêu cầu'),'danger full stop'):''}
      <hr><h3>${tr('Safety checks','Kiểm tra an toàn')}</h3>
      <ul class="logs"><li>${tr('No number or contact details collected','Không thu số điện thoại hoặc liên hệ')}</li><li>${tr('No real call, SMS, checkout or publication','Không gọi, nhắn tin, thanh toán hay đăng thật')}</li><li>${tr('Stop invalidates queued callbacks','Dừng sẽ hủy lượt gọi đang chờ')}</li><li>${tr('Only fictional actions stored on this device for 24 hours','Chỉ lưu thao tác giả trên thiết bị trong 24 giờ')}</li></ul>
      ${btn('reset',tr('Clear and restart test','Xóa và thử lại'),'secondary full stop',s.founderStopped)}
    </aside>
  </div><p class="foot">${tr('Private rehearsal, not the live Retell phone agent. Verification, booking, link delivery and listing publication are not connected here. The founder stop on this screen affects this local rehearsal only.','Bản thử riêng, không phải Retell đang hoạt động. Chưa nối xác minh thật, đặt lịch, gửi link hay đăng tin. Nút dừng trên trang chỉ dừng bản thử này.')}</p>`;
  const turns=$('#turns');if(turns)turns.scrollTop=turns.scrollHeight;
  bind(s);
}
function bind(s){
  for(const el of root.querySelectorAll('[data-fixture]'))el.onclick=()=>{if(busy||s.founderStopped||el.dataset.fixture===journey.fixture)return;journey=createJourney(el.dataset.fixture,uiLang);notice='';resetForm();store();redraw()};
  $('#choice')?.addEventListener('change',e=>{choice=e.target.value;agreed=false;redraw()});
  $('#date')?.addEventListener('input',e=>{local=e.target.value;agreed=false;$('#consent').checked=false;$('#request').disabled=true});
  $('#zone')?.addEventListener('change',e=>{zone=e.target.value;agreed=false;$('#consent').checked=false;$('#request').disabled=true});
  $('#consent')?.addEventListener('change',e=>{agreed=e.target.checked;$('#request').disabled=!agreed});
  for(const el of root.querySelectorAll('[id^=say-]'))el.onclick=()=>change('say',{action:el.id.slice(4),language:uiLang,channel:s.channel});
  for(const [id,type,value] of [
    ['stop',s.founderStopped?'resume':'stop',true],['verify','verify',true],
    ['request',s.callback?'reschedule':'request',()=>({choice,local:choice==='schedule'?local:'',zone:choice==='schedule'?zone:'',consent:agreed?CONSENT:null})],
    ['voice','voice',s.callback?.preferred_at?'simulate-scheduled-time':true],['wrong','wrong-recipient',true],
    ['withdraw','withdraw',true],['return-chat','return-chat',true],['approve','approve-draft',true]
  ]){const el=$('#'+id);if(el)el.onclick=()=>change(type,typeof value==='function'?value():value)}
  $('#reset').onclick=()=>{if(busy||s.founderStopped)return;journey=createJourney(journey.fixture,uiLang);notice='';resetForm();store();redraw()};
}
async function change(type,value){
  if(busy||disposed)return;busy=true;
  try{journey=apply(journey,type,value,now());notice='';agreed=false;store()}
  catch{notice=tr('That action is unavailable. Check consent, identity, timing or the stop control.','Chưa thực hiện được. Mình kiểm tra đồng ý, xác minh, giờ hẹn hoặc nút dừng nha.')}
  await redraw();busy=false;
}
$('#language').onclick=()=>{if(busy||disposed)return;uiLang=uiLang==='en'?'vi':'en';redraw()};
redraw();
return ()=>{disposed=true;root.replaceChildren()};
}
