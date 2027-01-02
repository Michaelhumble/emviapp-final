// Only submit city landing pages supported by currently reviewed public jobs.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { fetchReviewedCurrentJobs, citySitemapPaths, sitemapXml } from '../_shared/reviewedJobSitemap.ts';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/xml; charset=utf-8',
  'Cache-Control': 'public, max-age=300, s-maxage=600',
};
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS' || req.method === 'HEAD') return new Response(null, { headers });
  try {
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!);
    const jobs = await fetchReviewedCurrentJobs(client);
    return new Response(sitemapXml(citySitemapPaths(jobs, false)), { headers });
  } catch {
    return new Response('Unable to generate sitemap', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
});
