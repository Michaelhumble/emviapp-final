import React, { Suspense } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getArticleBySlug } from '@/data/blogArticles';
import DynamicSEO from '@/components/seo/DynamicSEO';

export default function BlogArticlePage() {
  const {slug} = useParams<{slug: string}>();
  const article = slug ? getArticleBySlug(slug) : undefined;
  if (!article) return (
    <div className="max-w-3xl mx-auto px-5 py-20">
      <DynamicSEO title="Article Not Found | EmviApp" description="This article could not be found." noIndex />
      <h1 className="font-playfair text-4xl font-semibold mb-4">Article not found</h1>
      <p className="text-muted-foreground mb-6">Explore more articles in the EmviApp Journal.</p>
      <Link className="text-primary font-semibold hover:underline" to="/blog">Back to the journal</Link>
    </div>
  );
  const Article = article.component;
  return <Suspense fallback={<div role="status" className="py-20 text-center text-muted-foreground">Loading article…</div>}><Article key={article.id} /></Suspense>;
}
