import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ListingPhoto({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string | undefined>();
  if (!src || src === failed) {
    return <div className="flex h-full w-full items-center justify-center gap-1 bg-muted text-xs text-muted-foreground" role="img" aria-label="Listing photo unavailable"><ImageOff className="h-4 w-4" aria-hidden="true" /><span>Photo unavailable</span></div>;
  }
  return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(src)} />;
}
