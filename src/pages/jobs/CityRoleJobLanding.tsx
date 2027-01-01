import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ReviewedSpecialtyPage, { type Specialty } from '@/components/marketplace/ReviewedSpecialtyPage';
import { specialty } from '@/lib/marketplace/reviewedListings';

const known: Specialty[] = ['nails','hair','barber','massage','skincare','makeup','brows-lashes','tattoo'];

export default function CityRoleJobLanding() {
  const { roleSlug, citySlug } = useParams();
  const key = specialty(roleSlug) as Specialty;
  if (!known.includes(key) || !citySlug || !/^[a-z0-9-]+-[a-z]{2}$/i.test(citySlug)) return <section className="mx-auto max-w-xl p-8"><h1 className="font-playfair text-3xl">Explore beauty jobs</h1><Link className="mt-4 block text-primary" to="/jobs">Browse current openings</Link></section>;
  return <><Helmet><link rel="canonical" href={'https://www.emvi.app/jobs/'+roleSlug+'/'+citySlug}/></Helmet><ReviewedSpecialtyPage industry={key} citySlug={citySlug}/></>;
}
