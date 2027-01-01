import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Container } from '@/components/ui/container';
import DynamicSEO from '@/components/seo/DynamicSEO';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { PRIMARY_JOURNEYS } from '@/config/primaryJourneys';
import { getRecentArticles, getAllCategories, getAllTags, type BlogArticle } from '@/data/blogArticles';

const POSTS_PER_PAGE = 12;
const BLOG_URL = 'https://www.emvi.app/blog';
const VIETNAMESE_CATEGORIES = new Set(['viec-lam-nail', 'mua-ban-salon', 'tuyen-dung', 'cong-dong', 'quan-ly-salon']);
const FEATURED_URL = '/blog/nail-salon-interview-questions-answers';
const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

const copy = {
  en: {
    title: 'The EmviApp Journal',
    intro: 'Ideas for a stronger beauty career and a better salon business.',
    search: 'Search articles, topics, or skills',
    clear: 'Clear search',
    removeTag: 'Remove topic filter',
    topics: 'Explore topics',
    english: 'English articles',
    vietnamese: 'Tiếng Việt',
    featured: 'Featured read',
    read: 'Read article',
    latest: 'Browse the journal',
    results: 'Search results',
    all: 'All articles',
    empty: 'No articles match your search.',
    retry: 'View all articles',
    articles: 'articles',
    article: 'article',
    page: 'Page',
    of: 'of',
    previous: 'Previous',
    next: 'Next',
    pagination: 'Article pages',
    tags: 'Popular topics',
    nextStep: 'Put your next step in motion.',
    nextDescription: 'Find beauty jobs, connect with talent, or explore salons on EmviApp.',
    about: 'About EmviApp',
    contact: 'Contact',
    language: 'Content is available in English and Vietnamese; article titles are shown in their original language.',
  },
  vi: {
    title: 'Tạp chí EmviApp',
    intro: 'Ý tưởng để phát triển nghề beauty và xây dựng tiệm vững vàng hơn.',
    search: 'Tìm bài viết, chủ đề hoặc tay nghề',
    clear: 'Xóa tìm kiếm',
    removeTag: 'Bỏ lọc chủ đề',
    topics: 'Khám phá chủ đề',
    english: 'English articles',
    vietnamese: 'Bài viết tiếng Việt',
    featured: 'Bài viết nổi bật',
    read: 'Đọc bài viết',
    latest: 'Khám phá bài viết',
    results: 'Kết quả tìm kiếm',
    all: 'Tất cả bài viết',
    empty: 'Không tìm thấy bài viết phù hợp.',
    retry: 'Xem tất cả bài viết',
    articles: 'bài viết',
    article: 'bài viết',
    page: 'Trang',
    of: '/',
    previous: 'Trước',
    next: 'Sau',
    pagination: 'Các trang bài viết',
    tags: 'Chủ đề phổ biến',
    nextStep: 'Bắt đầu bước tiếp theo của mình.',
    nextDescription: 'Tìm việc beauty, tìm thợ hoặc xem tiệm trên EmviApp.',
    about: 'Về EmviApp',
    contact: 'Liên hệ',
    language: 'Có bài viết tiếng Anh và tiếng Việt. Tiêu đề được giữ nguyên ngôn ngữ của bài.',
  },
} as const;

type Language = keyof typeof copy;
const articleLanguage = (article: BlogArticle): Language =>
  VIETNAMESE_CATEGORIES.has(article.categorySlug) ? 'vi' : 'en';
const normalize = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

function ArticleCover({ article, hero = false }: { article: BlogArticle; hero?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-secondary ${hero ? 'aspect-[4/3] md:aspect-auto md:min-h-[380px]' : 'aspect-[16/10]'}`}>
      {!failed && article.image ? (
        <img
          src={article.image}
          alt=""
          loading={hero ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={hero ? 'high' : 'auto'}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.025]"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-secondary text-muted-foreground" aria-hidden="true">
          <BookOpen className="h-12 w-12 stroke-[1.25]" />
        </div>
      )}
    </div>
  );
}

// Do not display an automatically refreshed date as a genuine publication date.
function ArticleDate({ article, language }: { article: BlogArticle; language: Language }) {
  if (article.id === 'ai-marketing-beauty-industry' || article.pinned) return null;
  const date = new Date(article.publishedAt);
  if (Number.isNaN(date.getTime())) return null;
  return <time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  }).format(date)}</time>;
}

function ArticleMeta({ article }: { article: BlogArticle }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium leading-relaxed text-muted-foreground">
      <span className="text-primary">{article.category}</span>
      <span aria-hidden="true">·</span>
      <span lang={articleLanguage(article)}>{articleLanguage(article) === 'vi' ? 'Tiếng Việt' : 'English'}</span>
      {article.readTime && <><span aria-hidden="true">·</span><span>{article.readTime}</span></>}
    </div>
  );
}

function ArticleCard({ article, language }: { article: BlogArticle; language: Language }) {
  return (
    <article className="min-w-0">
      <Link to={article.url} className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md ${focus}`}>
        <ArticleCover key={article.image} article={article} />
        <div className="flex flex-1 flex-col gap-3 p-5">
          <ArticleMeta article={article} />
          <h3 lang={articleLanguage(article)} className="flex-1 font-playfair text-[1.35rem] font-semibold leading-snug text-foreground group-hover:text-primary">
            {article.title}
          </h3>
          <div className="mt-1 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
            <ArticleDate article={article} language={language} />
            <ArrowUpRight className="ml-auto h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          </div>
        </div>
      </Link>
    </article>
  );
}

const BlogLanding = () => {
  const language = useLanguagePreference();
  const t = copy[language];
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const tag = searchParams.get('tag') ?? '';
  const filtered = Boolean(query.trim() || tag);
  const { articles, categories, tags } = useMemo(() => {
    // A single ordered archive retains all current article URLs, without rendering
    // the same article in multiple "latest", "featured" and "trending" sections.
    const seen = new Set<string>();
    const all = getRecentArticles().filter(article => {
      if (seen.has(article.url)) return false;
      seen.add(article.url);
      return true;
    });
    const first = all.find(article => article.url === FEATURED_URL);
    const ordered = first ? [first, ...all.filter(article => article !== first)] : all;
    return { articles: ordered, categories: getAllCategories().filter(category => category.count > 0), tags: getAllTags().slice(0, 8) };
  }, []);

  const matches = useMemo(() => {
    const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
    return articles.filter(article => {
      const haystack = normalize([article.title, article.description, article.category, ...article.tags].join(' '));
      return words.every(word => haystack.includes(word)) && (!tag || article.tags.includes(tag));
    });
  }, [articles, query, tag]);

  const totalPages = Math.max(1, Math.ceil(matches.length / POSTS_PER_PAGE));
  const rawPage = searchParams.get('page') ?? '1';
  const parsed = /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsed) ? Math.min(totalPages, Math.max(1, parsed)) : 1;
  const current = matches.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const hero = !filtered && page === 1 ? current[0] : undefined;
  const cards = hero ? current.slice(1) : current;
  const canonical = filtered || page === 1 ? BLOG_URL : `${BLOG_URL}?page=${page}`;
  const archiveLink = (number: number) => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query);
    if (tag) params.set('tag', tag);
    if (number > 1) params.set('page', String(number));
    return params.toString() ? `/blog?${params.toString()}` : '/blog';
  };
  const scrollToArchive = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };
  const updateQuery = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.delete('page');
    if (value) params.set('q', value);
    else params.delete('q');
    setSearchParams(params, { replace: true });
  };
  const pageNumbers = Array.from(new Set([1, page - 1, page, page + 1, totalPages]))
    .filter(number => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);
  const groups = [
    { key: 'en', heading: t.english, items: categories.filter(c => !VIETNAMESE_CATEGORIES.has(c.slug)) },
    { key: 'vi', heading: t.vietnamese, items: categories.filter(c => VIETNAMESE_CATEGORIES.has(c.slug)) },
  ];
  const seoDescription = 'Explore EmviApp’s beauty industry articles on careers, hiring, salon management, marketing and business ownership in English and Vietnamese.';

  return (
    <>
      <Helmet>
        {!filtered && page > 1 && <link rel="prev" href={`${BLOG_URL}${page === 2 ? '' : `?page=${page - 1}`}`} />}
        {!filtered && page < totalPages && <link rel="next" href={`${BLOG_URL}?page=${page + 1}`} />}
      </Helmet>
      <DynamicSEO
        title={page === 1 ? 'EmviApp Blog | Beauty Careers & Salon Business' : `EmviApp Blog | Page ${page}`}
        description={seoDescription}
        url={canonical}
        canonicalUrl={canonical}
        type="website"
        image="https://www.emvi.app/emvi-heart-og.png"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'The EmviApp Journal',
          description: seoDescription,
          url: BLOG_URL,
          publisher: { '@type': 'Organization', name: 'EmviApp', logo: { '@type': 'ImageObject', url: 'https://www.emvi.app/logo.png' } },
        }}
      />
      <div className="min-h-screen bg-background text-foreground">
        <Container className="max-w-[1400px] pb-16 pt-7 sm:pt-10 lg:pt-12">
          <section className="border-b border-border pb-6 md:pb-8" aria-labelledby="journal-title">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[3px] w-12 rounded-full bg-primary" aria-hidden="true" />
              <span className="h-[3px] w-5 rounded-full bg-sunshine" aria-hidden="true" />
            </div>
            <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,380px)]">
              <div className="min-w-0">
                <h1 id="journal-title" className="font-playfair text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
                  {t.title}<span className="text-primary">.</span>
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{t.intro}</p>
              </div>
              <div className="relative">
                <label htmlFor="journal-search" className="sr-only">{t.search}</label>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input id="journal-search" type="search" value={query} onChange={e => updateQuery(e.target.value)}
                  placeholder={t.search} autoComplete="off"
                  className={`h-12 w-full rounded-xl border border-border bg-card pl-12 pr-12 text-sm text-foreground placeholder:text-muted-foreground ${focus}`} />
                {query && <button type="button" onClick={() => updateQuery('')} aria-label={t.clear}
                  className={`absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-secondary ${focus}`}>
                  <X className="h-4 w-4" />
                </button>}
              </div>
            </div>
          </section>

          <nav aria-label={t.topics} className="flex flex-wrap items-center gap-2 py-5">
            <Link to="/blog" className={`rounded-full border px-4 py-2 text-sm font-medium ${!filtered ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:border-primary'} ${focus}`}>{t.all}</Link>
            {['career-growth', 'hiring-recruitment', 'salon-management', 'business-guide', 'viec-lam-nail', 'mua-ban-salon'].map(slug => {
              const category = categories.find(item => item.slug === slug);
              return category ? <Link key={slug} to={`/blog/categories/${slug}`} lang={VIETNAMESE_CATEGORIES.has(slug) ? 'vi' : 'en'}
                className={`rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:border-primary hover:text-primary ${focus}`}>{category.name}</Link> : null;
            })}
            <a href="#journal-topics" className={`inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-sm font-semibold text-primary hover:underline ${focus}`}>{t.topics}<ChevronRight className="h-4 w-4" aria-hidden="true" /></a>
          </nav>

          {hero && (
            <section aria-label={t.featured} className="mb-10">
              <article>
                <Link to={hero.url} className={`group grid overflow-hidden rounded-3xl border border-border bg-obsidian shadow-lg md:grid-cols-[1.12fr_1fr] ${focus}`}>
                  <ArticleCover key={hero.image} article={hero} hero />
                  <div className="flex min-w-0 flex-col items-start justify-center gap-5 p-7 text-pearl sm:p-10 lg:p-12">
                    <p className="border-b border-sunshine pb-2 text-sm font-semibold tracking-wide text-sunshine">{t.featured}</p>
                    <h2 lang={articleLanguage(hero)} className="font-playfair text-3xl font-semibold leading-[1.16] text-pearl sm:text-4xl lg:text-5xl">
                      {hero.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-sm text-platinum">
                      <span>{hero.category}</span><span aria-hidden="true">·</span><span>{articleLanguage(hero) === 'vi' ? 'Tiếng Việt' : 'English'}</span>
                      {hero.readTime && <><span aria-hidden="true">·</span><span>{hero.readTime}</span></>}
                      <ArticleDate article={hero} language={language} />
                    </div>
                    <span className="mt-2 inline-flex min-h-12 items-center gap-3 rounded-full bg-pearl px-6 py-3 text-sm font-semibold text-obsidian transition-colors group-hover:bg-sunshine">
                      {t.read}<ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </article>
            </section>
          )}

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_290px] xl:gap-12">
            <section className="min-w-0" aria-labelledby="journal-articles">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
                <h2 id="journal-articles" className="font-playfair text-3xl font-semibold sm:text-4xl">{filtered ? t.results : t.latest}</h2>
                <p aria-live="polite" className="text-sm text-muted-foreground">{matches.length} {matches.length === 1 ? t.article : t.articles}</p>
              </div>
              {tag && <Link to={query ? `/blog?q=${encodeURIComponent(query)}` : '/blog'}
                aria-label={`${t.removeTag}: ${tag}`} className={`mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm ${focus}`}>{tag}<X className="h-4 w-4" aria-hidden="true" /></Link>}
              {cards.length ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {cards.map(article => <ArticleCard key={article.url} article={article} language={language} />)}
                </div>
              ) : !hero ? (
                <div className="rounded-2xl border border-border bg-card p-8 text-center">
                  <p className="text-foreground">{t.empty}</p>
                  <Link to="/blog" className={`mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground ${focus}`}>{t.retry}</Link>
                </div>
              ) : null}

              {totalPages > 1 && <nav aria-label={t.pagination} className="mt-9 flex flex-wrap items-center justify-center gap-2 border-t border-border pt-6">
                {page > 1 && <Link to={archiveLink(page - 1)} onClick={scrollToArchive} className={`inline-flex min-h-11 items-center gap-1 rounded-lg border border-border bg-card px-3 text-sm font-medium hover:text-primary ${focus}`}><ChevronLeft className="h-4 w-4" aria-hidden="true" />{t.previous}</Link>}
                {pageNumbers.map((number, index) => <React.Fragment key={number}>
                  {index > 0 && number - pageNumbers[index - 1] > 1 && <span className="text-muted-foreground" aria-hidden="true">…</span>}
                  <Link to={archiveLink(number)} onClick={scrollToArchive} aria-current={number === page ? 'page' : undefined}
                    aria-label={`${t.page} ${number}`}
                    className={`grid h-11 min-w-11 place-items-center rounded-lg border px-2 text-sm font-semibold ${number === page ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:text-primary'} ${focus}`}>{number}</Link>
                </React.Fragment>)}
                {page < totalPages && <Link to={archiveLink(page + 1)} onClick={scrollToArchive} className={`inline-flex min-h-11 items-center gap-1 rounded-lg border border-border bg-card px-3 text-sm font-medium hover:text-primary ${focus}`}>{t.next}<ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>}
                <p className="basis-full text-center text-xs text-muted-foreground">{t.page} {page} {t.of} {totalPages}</p>
              </nav>}
            </section>

            <aside id="journal-topics" className="scroll-mt-28 min-w-0" aria-labelledby="journal-topics-title">
              <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 id="journal-topics-title" className="font-playfair text-2xl font-semibold">{t.topics}</h2>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t.language}</p>
                {groups.map(group => group.items.length > 0 && (
                  <div key={group.key} className="mt-5 border-t border-border pt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground" lang={group.key}>{group.heading}</h3>
                    <ul className="mt-2 grid gap-0.5 sm:grid-cols-2 lg:grid-cols-1">
                      {group.items.map(category => (
                        <li key={category.slug}>
                          <Link to={`/blog/categories/${category.slug}`} lang={group.key}
                            className={`group flex min-h-10 items-center justify-between gap-2 rounded-md px-2 py-2 text-sm font-medium leading-snug text-foreground hover:bg-secondary hover:text-primary ${focus}`}>
                            <span>{category.name}</span>
                            <span className="flex items-center gap-2 text-xs text-muted-foreground"><span aria-label={`${category.count} ${category.count === 1 ? t.article : t.articles}`}>{category.count}</span><ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /></span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {!!tags.length && <div className="mt-5 rounded-2xl border border-border bg-card p-5">
                <h3 className="font-playfair text-xl font-semibold">{t.tags}</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {tags.map(item => <Link key={item.name} to={`/blog?tag=${encodeURIComponent(item.name)}`}
                    className={`rounded-full border border-border px-3 py-2 text-xs text-foreground hover:border-primary hover:text-primary ${focus}`}>{item.name}</Link>)}
                </div>
              </div>}
            </aside>
          </div>

          <section className="mt-12 overflow-hidden rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-10" aria-labelledby="journal-next-step">
            <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
              <div>
                <h2 id="journal-next-step" className="font-playfair text-3xl font-semibold leading-tight">{t.nextStep}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.nextDescription}</p>
                <div className="mt-4 flex flex-wrap gap-5 text-sm"><Link to="/about" className={`font-medium text-primary hover:underline ${focus}`}>{t.about}</Link><Link to="/contact" className={`font-medium text-primary hover:underline ${focus}`}>{t.contact}</Link></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {PRIMARY_JOURNEYS.map(journey => {
                  const Icon = journey.icon;
                  return <Link key={journey.key} to={journey.path} className={`group flex min-h-14 items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold hover:border-primary hover:text-primary ${focus}`}>
                    <Icon className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                    <span className="flex-1">{journey[language]}</span><ArrowUpRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  </Link>;
                })}
              </div>
            </div>
          </section>
        </Container>
      </div>
    </>
  );
};

export default BlogLanding;
