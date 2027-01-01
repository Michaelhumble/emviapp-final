import React, { useState } from 'react';
import type { BlogArticle } from '@/data/blogArticles';

interface Props {
  article: BlogArticle;
  hero?: boolean;
  className?: string;
}
// Only actual bundled covers are shown. A missing image becomes a text-first layout,
// not a repeated stock photo or a broken third-party URL.
export default function JournalCover({article, hero = false, className = ''}: Props) {
  const [failed, setFailed] = useState(false);
  if (!article.image || failed) return null;
  return (
    <div className={`relative overflow-hidden rounded-xl bg-muted ${hero ? 'aspect-[16/9] md:aspect-[2/1]' : 'aspect-[16/10]'} ${className}`}>
      <img src={article.image} alt="" decoding="async"
        loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.025]" />
    </div>
  );
}
