// Small founder card only. No new storage, writes, provider access or auth flow.
const translations={
 en:{title:'Sunshine infrastructure',subtitle:'Private staging · real database connection',check:'Check connection',idle:'Not checked',loading:'Checking protected staging…',ready:'Connected · founder gate verified',locked:'Locked · founder review required',failed:'Connection unavailable or access changed. Check founder controls and try again.',stale:'Status expired. Check connection again.',business:'Pilot businesses',enabled:'Enabled businesses',members:'Authorized memberships',foot:'Read-only. Calls, billing, confirmed bookings and publication are off.',language:'Tiếng Việt',version:'Schema'},
 vi:{title:'Nền tảng Sunshine',subtitle:'Môi trường thử nghiệm riêng · kết nối dữ liệu thật',check:'Kiểm tra kết nối',idle:'Chưa kiểm tra',loading:'Đang kiểm tra kết nối bảo mật…',ready:'Đã kết nối · đã xác minh quyền founder',locked:'Đã khóa · cần quyền founder',failed:'Không thể kết nối hoặc quyền đã thay đổi. Kiểm tra quyền founder rồi thử lại.',stale:'Trạng thái đã hết hạn. Vui lòng kiểm tra lại.',business:'Cơ sở thử nghiệm',enabled:'Cơ sở đã kích hoạt',members:'Tài khoản được cấp quyền',foot:'Chỉ đọc. Chưa bật cuộc gọi, thanh toán, xác nhận lịch hẹn hay đăng tin.',language:'English',version:'Phiên bản'}
};
export function mountStageStatus(root,{client,epoch,allowed,ttl=60000}){
  let disposed=false,controller=null,serial=0,timer=null,lang='en',state=allowed&&epoch?'idle':'locked',data=null;
  root.innerHTML='<section class="fd-panel fd-stage-status" aria-labelledby="stage-status-title"><div class="fd-panel-head fd-stage-heading"><div><h2 id="stage-status-title"></h2><p data-stage="subtitle"></p></div><div class="fd-stage-actions"><button type="button" class="fd-stage-language" data-stage="language"></button><button type="button" class="fd-stage-check" data-stage="check"></button></div></div><div class="fd-stage-banner" role="status" aria-live="polite"><span class="fd-stage-dot" aria-hidden="true"></span><strong data-stage="status"></strong><span data-stage="version" class="fd-stage-version" hidden></span></div><dl class="fd-stage-grid" data-stage="metrics" hidden><div><dt data-stage="business"></dt><dd data-stage="tenantCount"></dd></div><div><dt data-stage="enabled"></dt><dd data-stage="enabledTenantCount"></dd></div><div><dt data-stage="members"></dt><dd data-stage="membershipCount"></dd></div></dl><p class="fd-stage-foot" data-stage="foot"></p></section>';
  const find=k=>root.querySelector('[data-stage="'+k+'"]');
  const clearTimer=()=>{if(timer!==null){clearTimeout(timer);timer=null}};
  function draw(){
    if(disposed)return;
    const t=translations[lang];
    root.querySelector('section').lang=lang;
    root.querySelector('h2').textContent=t.title;
    for(const k of ['subtitle','check','business','enabled','members','foot','language'])find(k).textContent=t[k];
    find('status').textContent=t[state];
    root.querySelector('.fd-stage-banner').dataset.state=state;
    find('check').disabled=state==='loading'||!allowed||!epoch;
    find('metrics').hidden=state!=='ready'||!data;
    find('version').hidden=state!=='ready'||!data;
    find('version').textContent=data?t.version+' '+data.schemaVersion:'';
    for(const k of ['tenantCount','enabledTenantCount','membershipCount'])find(k).textContent=data?String(data[k]):'';
  }
  async function refresh(){
    if(disposed||!allowed||!epoch||state==='loading')return;
    const generation=++serial;
    clearTimer();controller?.abort();controller=new AbortController();
    state='loading';data=null;draw();
    try{
      const next=await client.stageReadiness(epoch,controller.signal);
      if(disposed||generation!==serial||controller.signal.aborted)return;
      data=next;state='ready';draw();
      timer=setTimeout(()=>{if(!disposed&&generation===serial){data=null;state='stale';draw()}},ttl);
    }catch{
      if(disposed||generation!==serial)return;
      state='failed';data=null;draw();
    }
  }
  find('check').addEventListener('click',refresh);
  find('language').addEventListener('click',()=>{lang=lang==='en'?'vi':'en';draw()});
  draw();
  return ()=>{disposed=true;serial++;clearTimer();controller?.abort();root.replaceChildren()};
}
