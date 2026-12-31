import React from "react";

interface JobPhotoGalleryProps {
  urls: string[];
  jobTitle?: string;
  category?: string;
}

export default function JobPhotoGallery({ urls, jobTitle, category }: JobPhotoGalleryProps) {
  const [failed, setFailed] = React.useState<string[]>([]);
  const photos = urls?.filter(url => !failed.includes(url));
  if (!photos?.length) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
      {photos.map((u,i)=>(
        <div key={u} className="aspect-[16/10] overflow-hidden rounded-xl border">
          <img
            src={u}
            loading="lazy"
            decoding="async"
            alt={`${jobTitle || category || "Job"} · ${i+1}`}
            className="h-full w-full object-cover"
            onError={() => setFailed(prev => [...prev, u])}
          />
        </div>
      ))}
    </div>
  );
}
