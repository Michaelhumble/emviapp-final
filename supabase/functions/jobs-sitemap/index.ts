// Public Edge Function to serve Jobs sitemap and daily shards
// Routes:
//  - /jobs-sitemap.xml (index)
//  - /jobs-sitemaps/sitemap-YYYY-MM-DD.xml (daily shard)
// No external ping side effects.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { fetchReviewedCurrentJobs } from '../_shared/reviewedJobSitemap.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const BASE_URL = 'https://www.emvi.app';

function publicClient() {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!);
}

function xmlHeader() {
  return '<?xml version="1.0" encoding="UTF-8"?>';
}

function formatDate(d: string | Date) {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toISOString();
}

async function handleIndex() {
  const today = new Date();
  const y = today.getUTCFullYear();
  const m = String(today.getUTCMonth() + 1).padStart(2, '0');
  const d = String(today.getUTCDate()).padStart(2, '0');
  const shardPath = `${BASE_URL}/jobs-sitemaps/sitemap-${y}-${m}-${d}.xml`;

  const xml = [
    xmlHeader(),
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `  <sitemap>`,
    `    <loc>${shardPath}</loc>`,
    `    <lastmod>${formatDate(today)}</lastmod>`,
    `  </sitemap>`,
    '</sitemapindex>'
  ].join('\n');

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=600', ...corsHeaders } });
}

async function handleDaily(dateStr: string) {
  const jobs = await fetchReviewedCurrentJobs(publicClient());

  const urls = jobs.map((j: any) => {
    const loc = `${BASE_URL}/jobs/${j.id}`;
    const lastmod = Number.isFinite(Date.parse(j.updated_at)) ? `<lastmod>${formatDate(j.updated_at)}</lastmod>` : '';
    return `  <url>\n    <loc>${loc}</loc>\n    ${lastmod}\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
  });

  const xml = [
    xmlHeader(),
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>'
  ].join('\n');

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=600', ...corsHeaders } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const pathname = url.pathname;

    const isIndex = (
      pathname === '/jobs-sitemap' ||
      pathname.endsWith('/jobs-sitemap') ||
      pathname.endsWith('/jobs-sitemap.xml')
    );

    let dateMatch: RegExpMatchArray | null = null;
    if (pathname.includes('/jobs-sitemaps/')) {
      dateMatch = pathname.match(/sitemap-(\d{4}-\d{2}-\d{2})\.xml$/);
    }

    const commonHeaders = {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=600',
      ...corsHeaders,
    };

    // HEAD support: return same headers with 200
    if (req.method === 'HEAD') {
      if (isIndex || dateMatch) {
        return new Response(null, { headers: commonHeaders });
      }
    }

    if (isIndex) {
      return await handleIndex();
    }

    if (dateMatch) {
      const dateStr = dateMatch[1];
      return await handleDaily(dateStr);
    }

    return new Response('Not Found', { status: 404, headers: corsHeaders });
  } catch (e) {
    console.error('Sitemap error', e);
    return new Response('Server Error', { status: 500, headers: corsHeaders });
  }
});
