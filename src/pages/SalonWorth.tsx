import React, { useEffect, useRef, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import cover from '@/assets/blog/journal-salon-buyer-tour.webp';
import { DEFAULTS, studioMarkup, mountStudio } from '@/features/salon-intelligence/studio.mjs';

// Preserve the sole public /salon-worth route, site Layout, navigation, footer and global Sunshine.
export default function SalonWorth() {
  const vi = useLanguagePreference() === 'vi';
  const root = useRef<HTMLDivElement>(null);
  const model = useRef({ input: { ...DEFAULTS }, example: false, submitted: false });
  // Only trusted, bundled template strings; input values are set on form controls, not interpolated.
  const html = useMemo(() => ({ __html: studioMarkup(vi, cover) }), [vi]);
  useEffect(() => {
    if (!root.current) return;
    return mountStudio(root.current, vi, model.current);
  }, [vi]);
  const title = vi
    ? 'Tính giá trị tiệm nail, hair salon và beauty | EmviApp'
    : 'Free Salon Valuation Calculator for Nail, Hair & Beauty | EmviApp';
  const description = vi
    ? 'Tính thử giá trị tiệm beauty dựa trên thu nhập, hệ số minh họa và chi phí sang tiệm. Miễn phí, không cần tài khoản.'
    : 'Estimate what your nail salon, hair salon, barbershop or spa could be worth using annual earnings and transparent scenarios. Free, no account required.';
  return <>
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href="https://www.emvi.app/salon-worth" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content="https://www.emvi.app/salon-worth" />
      <meta property="og:type" content="website" />
    </Helmet>
    <div ref={root} dangerouslySetInnerHTML={html} />
  </>;
}
