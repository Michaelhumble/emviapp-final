import React from 'react';
import { useLocation } from 'react-router-dom';
import BaseSEO from './BaseSEO';
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from './jsonld';
import { metadataForPath, routeSeo } from '@/config/staticRouteSeo.mjs';

const GlobalSEOInjection: React.FC = () => {
  const { pathname } = useLocation();
  const meta = metadataForPath(pathname) || routeSeo['/'];
  const privateRoute = /^\/(?:admin(?:-dashboard)?|dashboard|auth|settings|profile|messages|my-jobs|my-bookings|signin|signup)(?:\/|$)/i.test(pathname);
  return (
    <BaseSEO title={meta.title} description={meta.description} canonical={pathname}
      noindex={privateRoute}
      jsonLd={pathname === '/' ? [buildOrganizationJsonLd(), buildWebsiteJsonLd()] : []}
    />
  );
};
export default GlobalSEOInjection;
