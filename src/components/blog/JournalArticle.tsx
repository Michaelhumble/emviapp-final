import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ChevronRight, Link2, Check } from 'lucide-react';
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
  const date = article.id === 'ai-marketing-beauty-industry' ||
    Number.isNaN(Date.parse(article.publishedAt)) ? undefined : article.publishedAt;
  const image = article.image ? new URL(article.image, BASE).href : undefined;
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: article.title, description: article.description, url: canonical,
    mainEntityOfPage: {'@type': 'WebPage', '@id': canonical},
    inLanguage: vi ? 'vi' : 'en', articleSection: article.category,
    ...(image ? {image} : {}), ...(date ? {datePublished: date} : {}),
    ...(article.updatedAt ? {dateModified: article.updatedAt} : {}),
    author: {'@type': 'Organization', name: article.author},
    publisher: {'@type': 'Organization', name: 'EmviApp', url: BASE}
  };

  const owner = article.journey === 'hire' || (!article.journey && ['hiring-recruitment', 'salon-management', 'tuyen-dung', 'quan-ly-salon'].includes(article.categorySlug));
  const salon = article.journey === 'salons' || (!article.journey && ['mua-ban-salon', 'business-guide'].includes(article.categorySlug));
  const primary = owner ? {path: '/post-job', label: vi ? 'Đăng tin tuyển thợ' : 'Post a job'} : salon ? {path: '/salons', label: vi ? 'Xem tiệm' : 'Explore salons'} : {path: '/jobs', label: vi ? 'Tìm việc' : 'Find beauty jobs'};
  const secondary = owner ? {path: '/jobs', label: vi ? 'Xem tin tuyển dụng' : 'Browse jobs'} : salon ? {path: '/sell-salon', label: vi ? 'Đăng bán tiệm' : 'List a salon'} : {path: '/blog', label: vi ? 'Đọc thêm hướng dẫn' : 'Explore more guides'};

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(canonical); setCopied(true); }
    catch { setCopied(false); }
  };

  return (
    <>
      <DynamicSEO title={article.title} description={article.description} image={image}
        url={canonical} canonicalUrl={canonical} type="article" author={article.author}
        publishedTime={date} modifiedTime={article.updatedAt} locale={vi ? 'vi_VN' : 'en_US'} tags={article.tags} structuredData={[schema, {
          '@context': 'https://schema.org', '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: 'EmviApp', item: BASE},
            {'@type': 'ListItem', position: 2, name: 'Blog', item: BASE + '/blog'},
            {'@type': 'ListItem', position: 3, name: article.title, item: canonical}
          ]
        }]} />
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
                  {article.updatedAt && <><span aria-hidden="true">·</span><span>{vi ? 'Cập nhật' : 'Updated'} <time dateTime={article.updatedAt}>{dateLabel(article.updatedAt, vi)}</time></span></>}
                  {article.readTime && <><span aria-hidden="true">·</span><span>{article.readTime}</span></>}
                </div>
                <button type="button" onClick={copyLink} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 font-medium hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">
                  {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                  {copied ? (vi ? 'Đã sao chép' : 'Copied') : (vi ? 'Sao chép liên kết' : 'Copy link')}
                </button>
              </div>
            </header>
            <JournalCover key={article.id} article={article} hero className="journal-hero" />
            {article.imageCredit && article.imageSource && <p className="mb-6 mt-2 text-right text-xs leading-relaxed text-muted-foreground">{vi ? 'Ảnh minh họa: ' : 'Illustrative photo: '}<a href={article.imageSource} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">{article.imageCredit} / Pexels</a></p>}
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
                {!article.updatedAt && <p className="journal-archive-note">{vi ? 'Bài viết lưu trữ. Số liệu, giá cả và các ví dụ cũ chưa được xác minh lại.' : 'From the archive. Earlier statistics, prices and examples have not been independently reverified.'}</p>}
                <div ref={body} className="journal-content">{children}</div>
                {article.sources && article.sources.length > 0 && <section aria-labelledby="journal-sources" className="journal-content mt-9 border-t border-border pt-5">
                  <h2 id="journal-sources">{vi ? 'Nguồn tham khảo' : 'Sources and further reading'}</h2>
                  <p className="text-sm text-muted-foreground">{vi ? 'Nguồn được xem khi cập nhật bài viết; các số liệu có thể thay đổi.' : 'Sources consulted for this revision; published figures and requirements can change.'}</p>
                  <ul>{article.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul>
                </section>}
                <details className="my-6 text-sm text-muted-foreground border-y border-border py-4">
                  <summary className="cursor-pointer font-medium text-foreground">{vi ? 'Về nội dung của EmviApp Journal' : 'About our editorial standards'}</summary>
                  <p className="mt-3 leading-relaxed">{vi ? 'EmviApp Journal sử dụng AI để hỗ trợ nghiên cứu và soạn bài. Ví dụ minh họa không phải lời kể của khách hàng. Chúng tôi không cam kết thu nhập, việc làm hay kết quả kinh doanh. Nếu thấy thông tin cần sửa, xin liên hệ với chúng tôi.' : 'EmviApp Journal uses AI-assisted research and writing. Illustrated examples are not customer testimonials. We do not guarantee earnings, jobs or business outcomes. Please tell us if information needs a correction.'} <Link to="/contact" className="text-primary underline">{vi ? 'Góp ý' : 'Suggest a correction'}</Link>.</p>
                </details>
                <div className="journal-next-step">
                  <h2 className="font-playfair text-2xl md:text-3xl font-semibold">{vi ? 'Bước tiếp theo của bạn' : 'Put your next step in motion.'}</h2>
                  <div className="flex flex-wrap gap-3 mt-5">
                    <Link to={primary.path} className="journal-action">{primary.label}<ArrowUpRight className="h-4 w-4" /></Link>
                    <Link to={secondary.path} className="journal-action journal-action-secondary">{secondary.label}<ArrowUpRight className="h-4 w-4" /></Link>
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
