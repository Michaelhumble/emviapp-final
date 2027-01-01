import React from 'react';
import { getArticleBySlug } from '@/data/blogArticles';
import JournalRecommendations from './JournalRecommendations';
export default function RelatedPosts({currentSlug, maxPosts = 3}: {currentSlug: string; maxPosts?: number}) {
  const article = getArticleBySlug(currentSlug);
  return article ? <JournalRecommendations article={article} limit={maxPosts} /> : null;
}
