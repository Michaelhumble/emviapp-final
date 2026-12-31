import type { PublicOpening } from './announcement';

async function photo(url?: string | null) {
  if (!url || !/^https:\/\//i.test(url)) return null;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';
  img.src = url;
  try { await img.decode(); return img; } catch { return null; }
}

export async function shareGraphic(job:PublicOpening, vi:boolean, preview:boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1350;
  const c = canvas.getContext('2d');
  if (!c) throw Error('Canvas unavailable');
  const image = await photo(job.image_url);
  c.fillStyle='#f8f7ff'; c.fillRect(0,0,1080,1350);
  const wash = c.createLinearGradient(0,0,1080,590);
  wash.addColorStop(0,'#211441'); wash.addColorStop(1,'#734ad8');
  c.fillStyle=wash; c.fillRect(0,0,1080,590);
  if (image) {
    const scale = Math.max(1080/image.naturalWidth,590/image.naturalHeight);
    const w=image.naturalWidth*scale, h=image.naturalHeight*scale;
    c.drawImage(image,(1080-w)/2,(590-h)/2,w,h);
    const shade=c.createLinearGradient(0,250,0,590);
    shade.addColorStop(0,'transparent'); shade.addColorStop(1,'rgba(15,8,39,.85)');
    c.fillStyle=shade; c.fillRect(0,250,1080,340);
  } else {
    c.strokeStyle='#ffffff2e'; c.lineWidth=4;
    for(let i=0;i<8;i++){c.beginPath(); c.arc(912,78,145+i*48,0,Math.PI*2); c.stroke();}
  }
  c.fillStyle='#fff'; c.font='bold 90px Georgia,serif';
  c.fillText(vi?'Đang tuyển':'Now hiring',64,512);
  c.fillStyle='#fff'; c.beginPath(); c.roundRect(60,54,preview?525:260,79,40); c.fill();
  c.fillStyle='#45249d'; c.font='bold 36px Arial,sans-serif';
  c.fillText(preview?'EmviApp   /   PREVIEW':'EmviApp',102,106);
  const line=(text:string,y:number,size:number,color:string,serif=false)=>{
    c.fillStyle=color;
    const font=serif?'Georgia,serif':'Arial,sans-serif';
    c.font='bold '+size+'px '+font;
    while(size>32 && c.measureText(text).width>940) c.font='bold '+(--size)+'px '+font;
    if(c.measureText(text).width>940) return false;
    c.fillText(text,68,y); return true;
  };
  const title=((vi && job.vietnamese_title)||job.title).trim().replace(/\s+/g,' ');
  c.font='bold 68px Georgia,serif';
  let first='', rest='';
  for(const word of title.split(' ')){
    if(rest || (first && c.measureText(first+' '+word).width>940)) rest=(rest+' '+word).trim();
    else first=(first+' '+word).trim();
  }
  if(!line(first,710,68,'#161126',true) || !line(rest,790,68,'#161126',true) ||
    !line(job.location||'',888,46,'#574f68')) throw Error('Long title');
  if(job.compensation_details?.trim()){
    c.fillStyle='#d7f8e7'; c.beginPath(); c.roundRect(46,948,988,118,23); c.fill();
    if(!line(job.compensation_details.trim(),1023,48,'#135738')) throw Error('Long pay');
  }
  c.fillStyle='#e0dbed'; c.fillRect(68,1144,944,3);
  line(vi?'Ứng tuyển miễn phí trên EmviApp':'Apply free on EmviApp',1245,52,'#5632b3');
  return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Export failed')),'image/png'));
}
