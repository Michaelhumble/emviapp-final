import React from "react";


interface JobPhotoGalleryProps {
  urls: string[];
  jobTitle?: string;
  category?: string;
}

export default function JobPhotoGallery({ urls, jobTitle, category }: JobPhotoGalleryProps) {
  if (!urls?.length) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
      {urls.map((u,i)=>(
        <div key={u+i} className="aspect-[16/10] overflow-hidden rounded-xl border">
          <img
            src={u}
            loading="lazy"
            decoding="async"
            alt={jobTitle || category || 'Workplace'}
            className="h-full w-full object-cover"
            onError={(e)=>{ e.currentTarget.parentElement?.setAttribute("hidden", ""); }}
          />
        </div>
      ))}
    </div>
  );
}
