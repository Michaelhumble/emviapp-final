import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { articleLanguage, getRelatedArticles, type BlogArticle } from '@/data/blogArticles';
import JournalCover from './JournalCover';

export function JournalCard({article}: {article: BlogArticle}) {
  const vi = articleLanguage(article) === 'vi';
  return (
    <Link to={article.url} lang={vi ? 'vi' : 'en'}
      className="group flex min-w-0 h-full flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
      {article.image && <JournalCover key={article.image} article={article} className="!rounded-none" />}
      <div className={`flex flex-1 flex-col p-5 md:p-6 ${article.image ? '' : 'border-t-4 border-primary/40'}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground mb-3">
          <span className="text-primary">{article.category}</span>
          <span>{article.readTime}</span>
        </div>
        <h3 className="font-playfair text-xl md:text-2xl font-semibold leading-snug text-foreground group-hover:text-primary mb-3">{article.title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground mb-5 line-clamp-3">{article.description}</p>
        <span className="mt-auto border-t border-border pt-4 flex items-center justify-between gap-2 text-sm font-semibold text-primary">
          {vi ? 'Đọc bài viết' : 'Read article'}<ArrowUpRight className="w-5 h-5 shrink-0" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export default function JournalRecommendations({article, limit = 3}: {article: BlogArticle; limit?: number}) {
  const vi = articleLanguage(article) === 'vi';
  const related = getRelatedArticles(article, limit);
  if (!related.length) return null;
  return (
    <section className="border-t border-border pt-10 md:pt-14 pb-12" aria-label={vi ? 'Bài viết liên quan' : 'Recommended reading'}>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <h2 className="font-playfair text-3xl md:text-4xl font-semibold text-foreground">{vi ? 'Đọc thêm' : 'Continue reading'}</h2>
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline" to="/blog">
          {vi ? 'Tất cả bài viết' : 'View all articles'}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
        {related.map(next => <JournalCard key={next.id} article={next} />)}
      </div>
    </section>
  );
}
