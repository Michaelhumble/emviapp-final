import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ReviewedSpecialtyPage from '@/components/marketplace/ReviewedSpecialtyPage';
import { specialty } from '@/lib/marketplace/reviewedListings';
import { parseCityStateSlug, isPublicSpecialty } from '@/lib/seo/localJobs';

export default function CityRoleJobLanding() {
  const { roleSlug, citySlug } = useParams();
  const key = specialty(roleSlug);
  const city = parseCityStateSlug(citySlug);
  if (!isPublicSpecialty(key) || !city) return <section className="mx-auto max-w-xl p-8"><Helmet><title>Explore beauty jobs | EmviApp</title><meta name="robots" content="noindex, follow"/><meta name="googlebot" content="noindex, follow"/></Helmet><h1 className="font-playfair text-3xl">Explore beauty jobs</h1><Link className="mt-4 block text-primary" to="/jobs">Browse current openings</Link></section>;
  if (key !== roleSlug || city.slug !== citySlug) return <Navigate to={`/jobs/${key}/${city.slug}`} replace />;
  return <><Helmet><link rel="canonical" href={`https://www.emvi.app/jobs/${key}/${city.slug}`}/></Helmet><ReviewedSpecialtyPage industry={key} citySlug={city.slug}/></>;
}
