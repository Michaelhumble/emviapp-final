import React from 'react';
import { Helmet } from 'react-helmet-async';
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from './jsonld';

// Page-level components own their title, canonical and robots directives.
const GlobalSEOInjection: React.FC = () => (
  <Helmet>
    <script type="application/ld+json">{JSON.stringify(buildOrganizationJsonLd())}</script>
    <script type="application/ld+json">{JSON.stringify(buildWebsiteJsonLd())}</script>
  </Helmet>
);
export default GlobalSEOInjection;
