import React from 'react';
import type { BlogArticle } from '@/data/blogArticles';
import JournalRecommendations from '@/components/blog/JournalRecommendations';
export default function RelatedArticles({currentArticle, limit = 3}: {currentArticle: BlogArticle; limit?: number}) {
  return <JournalRecommendations article={currentArticle} limit={limit} />;
}
