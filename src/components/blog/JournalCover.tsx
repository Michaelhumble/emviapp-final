import React, { useState } from 'react';
import { articleLanguage, type BlogArticle } from '@/data/blogArticles';

interface Props {
  article: BlogArticle;
  hero?: boolean;
  feature?: boolean;
  className?: string;
}
// Only actual bundled covers are shown. A missing image becomes a text-first layout,
// not a repeated stock photo or a broken third-party URL.
export default function JournalCover({article, hero = false, feature = false, className = ''}: Props) {
  const [failed, setFailed] = useState(false);
  if (!article.image || failed) return null;
  return (
    <div className={`relative w-full min-w-0 max-w-full overflow-hidden rounded-xl bg-muted ${feature ? 'aspect-[16/10] md:absolute md:inset-0 md:aspect-auto md:h-full' : hero ? 'aspect-[16/9] md:aspect-[2/1]' : 'aspect-[16/10]'} ${className}`}>
      <img src={article.image} alt={hero ? (article.imageAlt ?? '') : ''} decoding="async"
        loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.025]" />
      {article.imageIllustration && <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-1 text-xs font-medium text-white">{articleLanguage(article) === 'vi' ? 'Ảnh minh họa AI' : 'AI illustration'}</span>}
    </div>
  );
}
