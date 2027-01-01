import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ChevronRight, Link2, Check } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import DynamicSEO from '@/components/seo/DynamicSEO';
import { articleLanguage, getArticleById } from '@/data/blogArticles';
import JournalCover from './JournalCover';
import JournalRecommendations from './JournalRecommendations';
import '@/styles/journal-article.css';

const BASE = 'https://www.emvi.app';
const dateLabel = (date: string, vi: boolean) =>
  new Intl.DateTimeFormat(vi ? 'vi-VN' : 'en-US', {year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'}).format(new Date(date));

export default function JournalArticle({articleId, children}: {articleId: string; children: React.ReactNode}) {
  const article = getArticleById(articleId);
  const body = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<{id: string; title: string}[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!body.current) return;
    const entries: {id: string; title: string}[] = [];
    const used = new Set(Array.from(body.current.querySelectorAll<HTMLElement>('[id]')).map(el => el.id));
    const nodes = body.current.querySelectorAll<HTMLElement>('h2');
    nodes.forEach((heading, index) => {
      const title = heading.textContent?.trim();
      if (!title) return;
      if (!heading.id) {
        let id = `journal-section-${index + 1}`;
        while (used.has(id)) id += '-heading';
        heading.id = id;
        used.add(id);
      }
      entries.push({id: heading.id, title});
    });
    setHeadings(entries);
    setCopied(false);
    // Restore a deep link on direct navigation after the lazily loaded article mounts.
    if (window.location.hash) {
      let id = window.location.hash.slice(1);
      try { id = decodeURIComponent(id); } catch { /* keep literal fragment */ }
      document.getElementById(id)?.scrollIntoView();
    }
  }, [articleId]);

  if (!article) return <div className="max-w-3xl mx-auto p-12"><Link to="/blog">Back to the journal</Link></div>;
  const vi = articleLanguage(article) === 'vi';
  const canonical = BASE + article.url;
  // The legacy pinned article has a generated date, not a verified publication date.
  const date = article.pinned || article.id === 'ai-marketing-beauty-industry' ||
    Number.isNaN(Date.parse(article.publishedAt)) ? undefined : article.publishedAt;
  const image = article.image ? new URL(article.image, BASE).href : undefined;
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: article.title, description: article.description, url: canonical,
    mainEntityOfPage: {'@type': 'WebPage', '@id': canonical},
    inLanguage: vi ? 'vi' : 'en', articleSection: article.category,
    ...(image ? {image} : {}), ...(date ? {datePublished: date} : {}),
    author: {'@type': 'Organization', name: article.author},
    publisher: {'@type': 'Organization', name: 'EmviApp'}
  };

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(canonical); setCopied(true); }
    catch { setCopied(false); }
  };

  return (
    <>
      <DynamicSEO title={article.title} description={article.description} image={image}
        url={canonical} canonicalUrl={canonical} type="article" author={article.author}
        publishedTime={date} tags={article.tags} structuredData={[schema, {
          '@context': 'https://schema.org', '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: 'EmviApp', item: BASE},
            {'@type': 'ListItem', position: 2, name: 'Blog', item: BASE + '/blog'},
            {'@type': 'ListItem', position: 3, name: article.title, item: canonical}
          ]
        }]} />
      <Helmet><meta property="og:locale" content={vi ? 'vi_VN' : 'en_US'} /></Helmet>
      <div className="journal-article" lang={vi ? 'vi' : 'en'}>
        <div className="journal-wrap">
          <nav aria-label={vi ? 'Đường dẫn' : 'Breadcrumb'} className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground py-6">
            <Link to="/blog" className="inline-flex items-center gap-2 font-medium hover:text-primary"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{vi ? 'Tạp chí EmviApp' : 'EmviApp Journal'}</Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <Link to={`/blog/categories/${article.categorySlug}`} className="hover:text-primary">{article.category}</Link>
          </nav>
          <article aria-labelledby="journal-title">
            <header className="journal-header">
              <p className="journal-kicker">{article.category}</p>
              <h1 id="journal-title">{article.title}</h1>
              <p className="journal-deck">{article.description}</p>
              <div className="journal-byline">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="font-semibold text-foreground">{article.author}</span>
                  {date && <><span aria-hidden="true">·</span><time dateTime={date}>{dateLabel(date, vi)}</time></>}
                  {article.readTime && <><span aria-hidden="true">·</span><span>{article.readTime}</span></>}
                </div>
                <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 font-medium hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">
                  {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                  {copied ? (vi ? 'Đã sao chép' : 'Copied') : (vi ? 'Sao chép liên kết' : 'Copy link')}
                </button>
              </div>
            </header>
            <JournalCover key={article.id} article={article} hero className="journal-hero" />
            <div className={`journal-reading-layout ${headings.length > 2 ? 'has-toc' : ''}`}>
              {headings.length > 2 && (
                <aside className="journal-toc">
                  <details open>
                    <summary>{vi ? 'Trong bài viết này' : 'In this article'}</summary>
                    <ol>{headings.map(heading => <li key={heading.id}><a href={`#${heading.id}`}>{heading.title}</a></li>)}</ol>
                  </details>
                </aside>
              )}
              <div className="journal-reading">
                {date && new Date(date).getUTCFullYear() < 2027 && <p className="journal-archive-note">{vi ? 'Bài viết lưu trữ. Số liệu, giá cả và các ví dụ cũ chưa được xác minh lại.' : 'From the archive. Earlier statistics, prices and examples have not been independently reverified.'}</p>}
                <div ref={body} className="journal-content">{children}</div>
                <div className="journal-next-step">
                  <h2 className="font-playfair text-2xl md:text-3xl font-semibold">{vi ? 'Bước tiếp theo của bạn' : 'Put your next step in motion.'}</h2>
                  <div className="flex flex-wrap gap-3 mt-5">
                    <Link to="/jobs" className="journal-action">{vi ? 'Tìm việc' : 'Find beauty jobs'}<ArrowUpRight className="h-4 w-4" /></Link>
                    <Link to="/salons" className="journal-action journal-action-secondary">{vi ? 'Xem tiệm' : 'Explore salons'}<ArrowUpRight className="h-4 w-4" /></Link>
                  </div>
                </div>
              </div>
            </div>
          </article>
          <JournalRecommendations article={article} />
        </div>
      </div>
    </>
  );
}
