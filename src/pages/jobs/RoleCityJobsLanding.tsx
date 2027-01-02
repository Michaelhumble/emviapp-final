import React, { useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import BaseSEO from '@/components/seo/BaseSEO';
import { buildBreadcrumbJsonLd } from '@/components/seo/jsonld';
import { useOptimizedJobsData } from '@/hooks/useOptimizedJobsData';
import { JobCard } from '@/components/jobs/JobCard';
import { Container } from '@/components/ui/container';
import { parseCityStateSlug, locationMatchesCity } from '@/lib/seo/localJobs';
import { specialty } from '@/lib/marketplace/reviewedListings';
import { buildLeadCopy, findCitySeed } from '@/seo/locations/lead';
import { useOptimizedArtistsData } from '@/hooks/useOptimizedArtistsData';
import { ArtistForHireCard } from '@/components/artists/ArtistForHireCard';
import { Button } from '@/components/ui/button';

function toTitle(s: string) {
  return s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function RoleCityJobsLanding() {
  const params = useParams();
  const role = params.role || params.roleSlug || '';
  const cityState = params.cityState || params.citySlug || '';
  const navigate = useNavigate();
  const place = parseCityStateSlug(cityState);
  const normalized = place?.slug || '';
  useEffect(() => {
    if (cityState && normalized && cityState.toLowerCase() !== normalized) {
      navigate(`/jobs/${role}/${normalized}`, { replace: true });
    }
  }, [cityState, normalized, role, navigate]);
  const roleTitle = toTitle(role);
  const { city, state, label } = place || { city: '', state: '', label: 'this area' };
  const canonical = `https://www.emvi.app/jobs/${role}/${normalized || cityState}`;

  const { jobs = [], loading, error } = useOptimizedJobsData({ isSignedIn: false, limit: 100, citySlug: normalized || cityState });
  const filtered = useMemo(() => jobs.filter((j: any) =>
    locationMatchesCity(j.location, place) && specialty(j.category) === specialty(role)
  ), [jobs, city, state, role]);
  const count = filtered.length;
  
  const lead = buildLeadCopy({ city, state, role: roleTitle, countJobs: loading || error ? undefined : count });

  const { artists = [] } = useOptimizedArtistsData({ isSignedIn: false, limit: 50 });
  const filteredArtists = useMemo(() => artists.filter((a: any) =>
    locationMatchesCity(a.location, place) && ((a.specialties || a.specialty || '').toLowerCase().includes(role.toLowerCase()))
  ), [artists, city, role]);
  const seed = findCitySeed(normalized || cityState);
  const nearby = (seed?.nearby || []).slice(0, 6);

  const indexable = !!place && !loading && !error && count > 0;
  const title = `${roleTitle} jobs in ${label} | EmviApp`;
  const description = lead;

  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', url: 'https://www.emvi.app' },
    { name: 'Jobs', url: 'https://www.emvi.app/jobs' },
    { name: city, url: `https://www.emvi.app/jobs/${cityState}` },
    { name: roleTitle, url: canonical },
  ]);


  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: filtered.slice(0, 24).map((job: any, idx: number) => ({
      '@type': 'ListItem', position: idx + 1, url: `https://www.emvi.app${job.slug || `/jobs/${job.id}`}`, name: job.title
    })),
  };

  return (
    <Layout>
      <BaseSEO title={title} description={description} canonical={canonical} noindex={!indexable} jsonLd={[breadcrumb, ...(indexable ? [itemList] : [])]} />
      <section className="py-10">
        <Container>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{roleTitle} jobs in {label}</h1>
          <p className="text-muted-foreground mb-6">{lead}</p>

          {/* Sibling cities */}
          <div className="mb-6 flex flex-wrap gap-2 text-sm text-muted-foreground">
            {["new-york-ny","los-angeles-ca","chicago-il","houston-tx","dallas-tx","phoenix-az"].map((c) => (
              <a key={c} href={`/jobs/${role}/${c}`} className="rounded-full border border-border bg-card px-3 py-1 hover:bg-accent/30 transition-colors">
                {parseCityStateSlug(c)?.label || c}
              </a>
            ))}
          </div>

          {loading || error ? <p role={error ? 'alert' : 'status'} className="mb-6">{error ? 'Unable to load current jobs.' : 'Checking current openings…'}</p> : !count ? <p className="mb-6">No current openings are listed here yet. <a href="/jobs" className="text-primary">Browse all jobs</a></p> : null}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.slice(0, 24).map((j: any) => (<JobCard key={j.id} job={j} />))}
          </div>

          {/* Artists strip (blue minimal) */}
          {filteredArtists.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold mb-3">Hire {roleTitle} in {label}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredArtists.slice(0, 12).map((a: any) => (
                  <ArtistForHireCard key={(a as any).user_id || (a as any).id} artist={a as any} viewMode="public" theme="blue" hidePhoto contactGated variant="blueMinimal" />
                ))}
              </div>
            </div>
          )}

          {/* Nearby areas */}
          <div className="mt-10">
            <h2 className="text-xl font-semibold mb-3">Nearby areas</h2>
            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              {nearby.map((c) => (
                <a key={c} href={`/jobs/${role}/${c}`} className="rounded-full border border-border bg-card px-3 py-1 hover:bg-accent/30 transition-colors">
                  {parseCityStateSlug(c)?.label || c}
                </a>
              ))}
            </div>
          </div>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-xl">
              <a href="/post-job">Post a Job</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl">
              <a href="/auth/signup">Sign Up Free</a>
            </Button>
            <Button asChild size="lg" variant="ghost" className="rounded-xl">
              <a href={`/artists/${role}/${normalized || cityState}`}>Browse {roleTitle}</a>
            </Button>
          </div>
        </Container>
      </section>
    </Layout>
  );
}
