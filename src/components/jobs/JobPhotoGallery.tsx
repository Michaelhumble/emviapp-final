import React, {useState} from 'react';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';

type Props = { urls:string[]; jobTitle?:string; category?:string; fallback?:string };
export default function JobPhotoGallery({urls,jobTitle,fallback}:Props) {
  const vi=useLanguagePreference()==='vi';
  const [failed,setFailed]=useState<string[]>([]);
  const photos=urls.filter(u=>!failed.includes(u));
  const slides=photos.length?photos:fallback&&!failed.includes(fallback)?[fallback]:[];
  if(!slides.length)return null;
  return <div className="relative">
    <div className="flex snap-x snap-mandatory overflow-x-auto" tabIndex={slides.length>1?0:undefined}
      aria-label={vi?'Ảnh công việc':'Job photos'} role="group">
      {slides.map((url,i)=><img key={url+i} src={url} alt={photos.length?(jobTitle||'')+' · '+(i+1):''}
        loading={i===0?'eager':'lazy'} referrerPolicy="no-referrer"
        className="aspect-video w-full shrink-0 snap-start object-cover"
        onError={()=>setFailed(prev=>[...prev,url])}/>)}
    </div>
    {(!photos.length || slides.length>1) && <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-black/75 px-3 py-1 text-xs text-white">
      {photos.length?slides.length+(vi?' ảnh · Vuốt để xem':' photos · Swipe or scroll'):vi?'Hình minh họa':'Illustration'}
    </span>}
  </div>;
}
