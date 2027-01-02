import React from 'react';
import BaseSEO from './BaseSEO';
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from './jsonld';

const GlobalSEOInjection: React.FC = () => {
  return (
    <BaseSEO 
      title="EmviApp | Beauty Jobs, Salons & Career Resources"
      description="Explore nail, hair, barber, skincare, lash and other beauty jobs, salon business listings and career resources on EmviApp."
      canonical="https://www.emvi.app"
      jsonLd={[buildOrganizationJsonLd(), buildWebsiteJsonLd()]} 
    />
  );
};

export default GlobalSEOInjection;