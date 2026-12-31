import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { currentOpening } from '@/lib/jobs/visitor';
import { announcement, type PublicOpening } from '@/lib/jobs/announcement';
import { shareGraphic } from '@/lib/jobs/shareGraphic';

function Graphic({job,vi,preview}:{job:PublicOpening; vi:boolean; preview:boolean}) {
  const [url,setUrl] = useState('');
  const [file,setFile] = useState<File>();
  const [error,setError] = useState(false);
  useEffect(()=>{
    let active=true, objectUrl='';
    shareGraphic(job,vi,preview).then(blob=>{
      if(active){objectUrl=URL.createObjectURL(blob); setUrl(objectUrl);const f=new File([blob],vi?'EmviApp-vi.png':'EmviApp-en.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))setFile(f);}
    }).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[job,vi,preview]);
  if(error) return <p role="status">{vi?'Không tạo được ảnh. Bạn vẫn có thể chia sẻ nội dung.':'Image unavailable. You can still share the text and link.'}</p>;
  if(!url) return <p role="status">{vi?'Đang tạo ảnh…':'Preparing image…'}</p>;
  return <div className="grid justify-items-center gap-2">
    <img src={url} className="w-full max-w-[260px] rounded-xl border" alt={vi?'Xem trước ảnh tuyển dụng':'Hiring graphic preview'} />
    {file && <Button type="button" variant="outline" onClick={async()=>{
      try {await navigator.share({files:[file],text:announcement(job,vi)+'\n'+window.location.origin+'/jobs/'+encodeURIComponent(job.id)});}
      catch(e){if((e as Error).name!=='AbortError')setFile(undefined);}
    }}>{vi?'Chia sẻ ảnh':'Share graphic'}</Button>}
    <a download={'EmviApp-'+job.id+(vi?'-vi.png':'-en.png')} href={url} className="inline-flex min-h-11 items-center font-semibold text-primary underline">{vi?'Lưu ảnh PNG':'Save PNG'}</a>
  </div>;
}

export default function ShareOpening({job,expanded=false}:{job:PublicOpening;expanded?:boolean}) {
  const uiVi=useLanguagePreference()==='vi';
  const [vi,setVi]=useState(uiVi);
  const [open,setOpen]=useState(expanded);
  const [notice,setNotice]=useState('');
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{const id=window.setInterval(()=>setNow(Date.now()),30000);return ()=>window.clearInterval(id);},[]);
  if(!currentOpening(job,now))return null;
  const preview=!['emvi.app','www.emvi.app'].includes(window.location.hostname);
  const url=window.location.origin+'/jobs/'+encodeURIComponent(job.id);
  const text=announcement(job,vi);
  const action=async (share:boolean)=>{
    setNotice('');
    if(!currentOpening(job)){setNow(Date.now());return;}
    try{
      if(share){await navigator.share({text,url});return;}
      await navigator.clipboard.writeText(text+'\n'+url);
      setNotice(uiVi?'Đã sao chép nội dung và liên kết.':'Text and link copied.');
    }catch(e){
      if((e as Error).name!=='AbortError')setNotice(uiVi?'Chọn nội dung bên trên để sao chép.':'Select the text above to copy it manually.');
    }
  };
  return <section className="min-w-0 rounded-2xl border border-border bg-card p-4 text-left">
    <button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 font-semibold" aria-expanded={open} onClick={()=>setOpen(!open)}>
      {uiVi?'Chia sẻ tin tuyển dụng':'Share this opening'}<span aria-hidden>{open?'−':'+'}</span>
    </button>
    {open && <div className="grid min-w-0 gap-3">
      {preview && <p className="text-sm text-amber-800">{uiVi?'Liên kết thử nghiệm cần quyền truy cập.':'Private preview link. Recipients need preview access.'}</p>}
      <div className="flex gap-2">{[false,true].map(v=><Button key={String(v)} type="button" variant={v===vi?'default':'outline'} aria-pressed={v===vi} onClick={()=>{setVi(v);setNotice('');}}>{v?'Tiếng Việt':'English'}</Button>)}</div>
      <p lang={vi?'vi':'en'} className="select-all whitespace-pre-line rounded-xl bg-muted p-3 text-sm [overflow-wrap:anywhere]">{text+'\n'+url}</p>
      <div className="flex flex-wrap gap-2">
        {typeof navigator.share==='function' && <Button type="button" onClick={()=>action(true)}>{uiVi?'Chia sẻ':'Share'}</Button>}
        <Button type="button" variant="outline" onClick={()=>action(false)}>{uiVi?'Sao chép tin và liên kết':'Copy text & link'}</Button>
      </div>
      {notice && <p role="status">{notice}</p>}
      <Graphic key={JSON.stringify([job.id,job.title,job.vietnamese_title,job.image_url,job.location,job.compensation_details,vi])} job={job} vi={vi} preview={preview}/>
    </div>}
  </section>;
}
