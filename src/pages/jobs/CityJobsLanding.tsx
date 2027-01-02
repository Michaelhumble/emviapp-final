import React, { useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import BaseSEO from '@/components/seo/BaseSEO';
import { buildBreadcrumbJsonLd } from '@/components/seo/jsonld';
import { useOptimizedJobsData } from '@/hooks/useOptimizedJobsData';
import { JobCard } from '@/components/jobs/JobCard';
import { Container } from '@/components/ui/container';
import { useOptimizedArtistsData } from '@/hooks/useOptimizedArtistsData';
import { ArtistForHireCard } from '@/components/artists/ArtistForHireCard';
import { Link } from 'react-router-dom';
import { parseCityStateSlug, locationMatchesCity } from '@/lib/seo/localJobs';
import { CITIES } from '@/seo/locations/seed';
import { buildLeadCopy } from '@/seo/locations/lead';
import { generateMetaDescription } from '@/utils/seoHelpers';

export default function CityJobsLanding() {
  const { cityState } = useParams();
  const navigate = useNavigate();
  const place = parseCityStateSlug(cityState);
  const normalized = place?.slug || '';
  useEffect(() => {
    if (cityState && normalized && cityState.toLowerCase() !== normalized) {
      navigate(`/jobs/${normalized}`, { replace: true });
    }
  }, [cityState, normalized, navigate]);
  const { city, state, label } = place || { city: '', state: '', label: 'this area' };
  const canonical = `https://www.emvi.app/jobs/${normalized || cityState}`;

  const { jobs = [], loading, error } = useOptimizedJobsData({ isSignedIn: false, limit: 100, citySlug: normalized || cityState });
  const { artists = [] } = useOptimizedArtistsData({ isSignedIn: false, limit: 12 });
  const cityJobs = useMemo(() => jobs.filter((j: any) => locationMatchesCity(j.location, place)), [jobs, city, state]);
  const cityArtists = useMemo(() => artists.filter((a: any) => locationMatchesCity(a.location, place)), [artists, city, state]);
  const count = cityJobs.length;


  const ready = !!place && !loading && !error;
  const indexable = ready && count > 0;
  const title = `Beauty jobs in ${label} | EmviApp`;
  const lead = buildLeadCopy({ city, state, countJobs: ready ? count : undefined, countArtists: cityArtists.length, slug: normalized || cityState });
  const description = generateMetaDescription(lead, 180);
  const seedCity = CITIES.find(c => c.slug === (normalized || cityState));
  const nearby = (seedCity?.nearby || []).slice(0, 6);


  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', url: 'https://www.emvi.app' },
    { name: 'Jobs', url: 'https://www.emvi.app/jobs' },
    { name: `Beauty jobs in ${label}`, url: canonical },
  ]);

  // Minimal ItemList for jobs
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: cityJobs.slice(0, 24).map((job: any, idx: number) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `https://www.emvi.app${job.slug || `/jobs/${job.id}`}`,
      name: job.title,
    })),
  };

  return (
    <Layout>
      <BaseSEO title={title} description={description} canonical={canonical} noindex={!indexable} jsonLd={[breadcrumb, ...(indexable ? [itemList] : [])]} />
      <section className="py-10">
        <Container>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Beauty jobs in {label}</h1>
          <p className="text-muted-foreground mb-6">{lead}</p>

          {/* Top roles in city */}
          <div className="mb-6 flex flex-wrap gap-2 text-sm text-muted-foreground">
            {["nails","hair","brows-lashes","makeup","skincare","barber"].map((r) => (
              <Link key={r} to={`/jobs/${r}/${normalized || cityState}`} className="rounded-full border border-border bg-card px-3 py-1 hover:bg-accent/30 transition-colors">
                {r.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </Link>
            ))}
          </div>

          {!place ? <p className="mb-6">Choose a valid city or <Link to="/jobs">browse all jobs</Link>.</p> : !ready ? <p role={error ? 'alert' : 'status'} className="mb-6 text-muted-foreground">{error ? 'Unable to load current jobs. Browse all jobs or try again later.' : 'Checking current openings…'}</p> :
            !count ? <div className="mb-6 rounded-xl border p-5"><p>No current openings are listed here yet.</p><Link to="/jobs" className="text-primary">Browse all current jobs</Link></div> : null}
          {/* Featured jobs */}
          {count > 0 && <h2 className="text-xl font-semibold mb-3">Current jobs</h2>}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
            {cityJobs.slice(0, 6).map((j: any) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>

          {/* Latest jobs */}
          {count > 6 && <h2 className="text-xl font-semibold mb-3">More in {label}</h2>}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {cityJobs.slice(6, 24).map((j: any) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>

          {/* Artists strip */}
          {cityArtists.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold mb-3">Hire artists in {label}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cityArtists.slice(0, 12).map((a: any) => (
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
                <Link key={c} to={`/jobs/${c}`} className="rounded-full border border-border bg-card px-3 py-1 hover:bg-accent/30 transition-colors">
                  {parseCityStateSlug(c)?.label || c}
                </Link>
              ))}

            </div>
          </div>

          {/* CTAs */}
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/post-job" className="rounded-xl border border-border bg-card px-4 py-2 hover:bg-accent/30 transition-colors">Post a job</Link>
            <Link to={`/artists/nails/${normalized || cityState}`} className="rounded-xl border border-border bg-card px-4 py-2 hover:bg-accent/30 transition-colors">Browse artists</Link>
          </div>
        </Container>
      </section>
    </Layout>
  );
}
