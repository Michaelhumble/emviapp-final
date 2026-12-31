import {answer,draft,lines,shifts,ownerFields} from './intake.mjs'

export function mountIntake(host,clips,apply=null,initialVietnamese=true){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 let vi=initialVietnamese, step=-1, answers=[], audio, recognizer, dead=false, timer, pending='', take=0
 const t=(en,vn)=>vi?vn:en
 const urls=clips.map(b=>URL.createObjectURL(new Blob([Uint8Array.from(atob(b),x=>x.charCodeAt(0))],{type:'audio/mpeg'})))
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
 const css=`
 :host{display:block;font:16px/1.45 system-ui;color:#221d37}*{box-sizing:border-box}
 section{border:1px solid #e2dff0;background:white;border-radius:24px;padding:clamp(14px,4vw,28px);max-width:570px;margin:auto;box-shadow:0 14px 48px #3123660b}
 header,nav{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
 strong{font-size:16px}b{color:#673fd7}small,p{font-size:14px;color:#605d70}p{margin:10px 0}
 article{background:linear-gradient(125deg,#211641,#533298);color:white;padding:20px;border-radius:18px;margin:15px 0;overflow-wrap:anywhere}
 h2{font-size:clamp(21px,5vw,26px);font-weight:550;line-height:1.24;letter-spacing:-.02em;margin:12px 0}
 article small{color:#f7db92;font-size:12px;font-weight:700;letter-spacing:.09em}
 button,input{font:inherit;border:1px solid #ddd9e9;border-radius:13px;min-height:46px;background:white;color:#342850;padding:10px 13px;cursor:pointer}
 button{font-size:15px;font-weight:600;flex:1 0 auto}button:hover{border-color:#6741cc}
 header button{flex:none}button.main{background:#653acc;border-color:#653acc;color:#fff}button.exit{color:#ab3247}
 input{width:100%;margin:6px 0 10px;cursor:text}form,footer{margin-top:14px}
 pre{white-space:pre-wrap;overflow-wrap:anywhere;font:500 18px/1.6 system-ui;background:#f6f5fb;padding:15px;border-radius:14px}
 progress{width:100%;height:7px;accent-color:#e4ae43}footer button{border:none;font-size:14px;padding:6px}
 `
 function el(tag,text,parent,cls=''){
   const node=document.createElement(tag);node.className=cls
   if(text!=null)node.textContent=text
   parent.append(node);return node
 }
 function button(parent,text,click,cls=''){
   const b=el('button',text,parent,cls);b.type='button';b.onclick=click;return b
 }
 function silence(){
   ++take;clearTimeout(timer)
   if(audio){audio.pause();audio=null}
   if(recognizer){recognizer.abort();recognizer=null}
 }
 function end(kind){
   silence();answers=[];pending='';step=kind;render()
 }
 function render(play=false){
   silence();if(dead)return
   root.replaceChildren();el('style',css,root)
   const box=el('section',null,root);box.lang=vi?'vi':'en'
   const header=el('header',null,box)
   el('strong','☀️  Sunshine  /  EmviApp',header)
   button(header,vi?'English':'Tiếng Việt',()=>{vi=!vi;pending='';render()})
   el('p',apply?t('Private preview · No dialing','Bản thử riêng tư · Không gọi điện'):t('Private rehearsal · Sample answers only · No dialing','Bản thử riêng tư · Chỉ dùng dữ liệu mẫu · Không gọi điện'),box)
   const card=el('article',null,box)
   if(step===-1||typeof step==='string'){
     el('small','VOICE 01   /   AI',card)
     el('h2',step==='human'?t('Stopped. No handoff was sent.','Đã dừng. Chưa chuyển cho nhân viên.'):step==='filled'?t('All staffed. No draft needed.','Tiệm đã đủ thợ. Không tạo tin.'):step==='stop'?t('Session cleared.','Đã xóa phiên thử.'):t('Try a hiring conversation','Thử trò chuyện cùng Sunshine'),card)
     el('p',apply?t('Answer five questions to fill your form. Review it before confirming.','Trả lời 5 câu để điền đơn. Anh chị xem lại trước khi xác nhận nha.'):t('Play the salon owner. Answer five questions, then check your draft. Nothing is saved or posted.','Anh chị đóng vai chủ tiệm, trả lời 5 câu rồi xem lại tin. Không lưu hay đăng tin.'),box)
     const nav=el('nav',null,box)
     button(nav,apply?t('Begin','Bắt đầu'):t('Start rehearsal','Bắt đầu trò chuyện'),()=>{step=0;render(true)},'main')
     return
   }
   const idx=step+(vi?0:6)
   el('small',step===5?t('REVIEW ONLY','XEM LẠI'):'SUNSHINE   /   '+(step+1)+' '+t('OF','TRÊN')+' 5',card)
   el('h2',lines[idx],card)
   const bar=el('progress',null,card);bar.max=5;bar.value=step
   const controls=el('nav',null,box)
   const feedback=el('p','',box);feedback.setAttribute('role','status')
   function speak(){
     silence();const ticket=take
     audio=new Audio(urls[idx])
     audio.play().catch(()=>{if(ticket===take)feedback.textContent=t('Tap Replay to listen.','Bấm nghe lại.')})
   }
   button(controls,t('▶ Replay','▶ Nghe lại'),speak)
   button(controls,t('End & clear','Dừng và xóa'),()=>end('stop'),'exit')
   if(step===5){
     const text=draft(answers,vi)
     el('pre',text,box)
     const edits=el('nav',null,box)
     button(edits,t('Edit answers','Sửa câu trả lời'),()=>{step=1;render()})
     if(apply)button(edits,t('Use in my form','Điền vào đơn'),()=>apply(ownerFields(answers),vi),'main')
     else button(edits,t('Copy draft','Sao chép tin'),async()=>{
       try{await navigator.clipboard.writeText(text);feedback.textContent=t('Draft copied.','Đã sao chép.')}
       catch{feedback.textContent=t('Select the draft to copy.','Chọn nội dung để sao chép.')}
     },'main')
   }else{
     const form=el('form',null,box)
     function submit(value){
       const result=answer(step,value)
       if(!result){feedback.textContent=t('Please clarify or use a choice. Leave out contact details.','Xin nói rõ hơn hoặc chọn bên dưới. Không ghi thông tin liên hệ.');return}
       if(result.end)return end(result.end)
       answers[step]=result.value;pending='';step++;render(true)
     }
     if(step===0||step===2){
       const options=el('nav',null,form)
       const choices=step===0?[t('Yes','Còn'),t('No','Không')]:shifts.map(x=>x[+vi])
       choices.forEach((x,i)=>button(options,x,()=>submit(x),i===0?'main':''))
     }
     const label=el('label',t('Your answer','Câu trả lời'),form)
     const input=el('input',null,label);input.autocomplete='off';input.maxLength=130
     input.value=pending||(typeof answers[step]==='string'?answers[step]:'')
     input.placeholder=[t('Yes or no','Còn hay không'), 'San Jose, CA',t('Full time','Toàn thời gian'),t('Gel, acrylics','Bột, gel'),t('Pay amount or skip','Mức lương hoặc bỏ qua')][step]
     input.oninput=()=>{pending=input.value;silence();feedback.textContent=''}
     const buttons=el('nav',null,form)
     if(Recognition)button(buttons,t('Speak','Trả lời bằng giọng nói'),()=>{
       silence();const ticket=take
       const fail=()=>{if(ticket===take)feedback.textContent=t('Use your keyboard microphone or type.','Dùng mic trên bàn phím hoặc gõ câu trả lời.')}
       try{
         const mic=new Recognition();recognizer=mic
         mic.lang=vi?'vi-VN':'en-US';mic.continuous=false;mic.interimResults=false
         mic.onresult=e=>{
           if(ticket!==take)return
           const text=e.results[0][0].transcript
           const result=answer(step,text)
           if(result?.end)return end(result.end)
           pending=input.value=text;feedback.textContent=t('Check the words, then continue.','Kiểm tra rồi bấm tiếp tục.')
         }
         mic.onend=()=>{if(ticket===take){clearTimeout(timer);recognizer=null;if(!input.value)fail();else if(feedback.textContent.endsWith('…'))feedback.textContent=''}}
         mic.onerror=fail;mic.start()
         feedback.textContent=t('Listening…','Đang nghe…')
         timer=setTimeout(()=>{if(ticket===take)mic.stop()},12000)
       }catch{fail()}
     })
     if(step===4)button(buttons,t('Skip','Bỏ qua'),()=>submit('skip'))
     const next=el('button',t('Continue','Tiếp tục'),buttons,'main');next.type='submit'
     form.onsubmit=e=>{e.preventDefault();submit(input.value)}
     el('p',t('Speech may be processed by your browser’s voice service. You can also type or use keyboard dictation.','Dịch vụ giọng nói của trình duyệt có thể xử lý âm thanh. Anh chị cũng có thể gõ hoặc dùng mic trên bàn phím.'),box)
     const foot=el('footer',null,box)
     if(step>0)button(foot,t('Back','Quay lại'),()=>{pending='';step--;render()})
     button(foot,t('Ask for a person','Gặp nhân viên'),()=>end('human'))
   }
   if(play)speak()
 }
 render()
 return ()=>{dead=true;silence();answers=[];pending='';urls.forEach(x=>URL.revokeObjectURL(x));root.replaceChildren()}
}
