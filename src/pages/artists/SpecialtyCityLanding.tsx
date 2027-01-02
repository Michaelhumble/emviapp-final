import React, { useMemo } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import BaseSEO from '@/components/seo/BaseSEO';
import { buildBreadcrumbJsonLd } from '@/components/seo/jsonld';
import { useArtistsSearch } from '@/hooks/useArtistsSearch';
import { Container } from '@/components/ui/container';
import { ArtistForHireCard } from '@/components/artists/ArtistForHireCard';
import { findCitySeed } from '@/seo/locations/lead';
import { parseCityStateSlug, locationMatchesCity, isPublicSpecialty } from '@/lib/seo/localJobs';

const labels: Record<string, string> = {
  nails: 'Nail Technicians', hair: 'Hair Stylists', barber: 'Barbers', skincare: 'Estheticians',
  makeup: 'Makeup Artists', 'brows-lashes': 'Lash & Brow Artists', massage: 'Massage Therapists', tattoo: 'Tattoo Artists'
};
const matchesRole = (record: unknown, role: string) => {
  const value = Array.isArray(record) ? record.join(' ') : String(record ?? '');
  const patterns: Record<string, RegExp> = {
    nails: /nail|manicur|pedicur/i, hair: /hair|stylist/i, barber: /barber/i,
    skincare: /skin|esthetic|aesthetic/i, makeup: /makeup|make-up/i,
    'brows-lashes': /brow|lash/i, massage: /massage/i, tattoo: /tattoo/i
  };
  return patterns[role]?.test(value) ?? false;
};
export default function SpecialtyCityLanding() {
  const { specialty = '', cityState } = useParams();
  const role = ({ esthetics: 'skincare', lashes: 'brows-lashes' } as Record<string,string>)[specialty] || specialty;
  const place = parseCityStateSlug(cityState);
  if (!place || !isPublicSpecialty(role)) {
    return <Layout><BaseSEO title="Artist location not found | EmviApp" description="Explore beauty professionals or post an opening on EmviApp." canonical={`/artists/${specialty}/${cityState || ''}`} noindex />
      <Container className="py-16 text-center"><h1 className="text-3xl font-semibold">Artist location not found</h1>
        <p className="my-5 text-muted-foreground">Choose another location or post a job for your salon.</p>
        <Link className="text-primary underline mr-5" to="/artists">Browse artists</Link>
        <Link className="text-primary underline" to="/post-job">Post a job</Link>
      </Container></Layout>;
  }
  if (specialty !== role || cityState !== place.slug) return <Navigate to={`/artists/${role}/${place.slug}`} replace />;
  return <ArtistCity key={`${role}/${place.slug}`} role={role} place={place} />;
}

function ArtistCity({role, place}: {role: string; place: NonNullable<ReturnType<typeof parseCityStateSlug>>}) {
  const { items = [], loading, error } = useArtistsSearch({ available: true, location: place.city });
  const filtered = useMemo(() => items.filter((a: any) =>
    locationMatchesCity(a.location, place) && matchesRole(a.specialties || a.specialty, role)
  ), [items, place, role]);
  const label = labels[role];
  const canonical = `/artists/${role}/${place.slug}`;
  const title = `Hire ${label} in ${place.label} | EmviApp`;
  const description = `Explore ${label.toLowerCase()} in ${place.label}. Review profiles and post a salon job on EmviApp.`;
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', url: 'https://www.emvi.app/' },
    { name: 'Artists', url: 'https://www.emvi.app/artists' },
    { name: `${label} in ${place.label}`, url: 'https://www.emvi.app' + canonical },
  ]);
  const nearby = (findCitySeed(place.slug)?.nearby || []).slice(0,6);
  const ready = !loading && !error && filtered.length > 0;
  return <Layout>
    <BaseSEO title={title} description={description} canonical={canonical} noindex={!ready} jsonLd={[breadcrumb]} />
    <Container className="py-10">
      <h1 className="text-3xl md:text-4xl font-semibold mb-3">Hire {label} in {place.label}</h1>
      <p className="text-muted-foreground mb-5">{description}</p>
      <Link to="/post-job" className="inline-flex rounded-lg bg-primary text-primary-foreground px-5 py-3 font-semibold">Post a job</Link>
      {loading ? <p className="mt-8">Loading profiles…</p> : error ? <p className="mt-8">Profiles could not be loaded. Try again later.</p> :
        filtered.length ? <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.slice(0,12).map((a:any) => <ArtistForHireCard key={a.user_id || a.id} artist={a} viewMode="public" theme="blue" hidePhoto contactGated variant="blueMinimal" />)}
        </div> : <p className="mt-8">No matching profiles are currently shown for this location. Posting an opening is another way to make your hiring needs visible.</p>}
      {nearby.length > 0 && <nav className="mt-10" aria-label="Nearby areas"><h2 className="text-xl font-semibold mb-3">Nearby areas</h2>
        <div className="flex flex-wrap gap-2">{nearby.map(slug => <Link key={slug} to={`/artists/${role}/${slug}`} className="rounded-full border px-3 py-1">{parseCityStateSlug(slug)?.label || slug}</Link>)}</div>
      </nav>}
    </Container>
  </Layout>;
}
