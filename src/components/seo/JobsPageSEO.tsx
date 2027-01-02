import React from 'react';
import ComprehensiveSEO from './ComprehensiveSEO';
import { Job } from '@/types/job';
import { SITE_BASE_URL } from '@/config/seo';

interface JobsPageSEOProps {
  jobs: Job[];
  currentPage?: number;
  location?: string;
  category?: string;
}

const JobsPageSEO: React.FC<JobsPageSEOProps> = ({ 
  jobs = [], 
  currentPage = 1,
  location,
  category
}) => {
  const baseUrl = SITE_BASE_URL || 'https://www.emvi.app';
  
  // Generate dynamic title and description
  const locationText = location ? ` in ${location}` : '';
  const categoryText = category ? `${category} ` : 'Beauty ';
  const pageText = currentPage > 1 ? ` - Page ${currentPage}` : '';
  
  const title = `${categoryText}Jobs${locationText} | EmviApp${pageText}`;
  const description = `Find ${categoryText.toLowerCase()}jobs${locationText} on EmviApp. Browse current listings and compare opportunities.`;

  // Generate ItemList structured data for visible jobs
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": `${categoryText}Jobs${locationText}`,
    "description": description,
    "numberOfItems": jobs.length,
    "itemListElement": jobs.slice(0, 20).map((job, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": job.title,
      "url": `${baseUrl}/jobs/${job.id}`
    }))
  };

  // BreadcrumbList — helps Google place /jobs in the site hierarchy
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": baseUrl },
      {
        "@type": "ListItem",
        "position": 2,
        "name": `${categoryText.trim()} Jobs${locationText}`,
        "item": `${baseUrl}/jobs`,
      },
    ],
  };

  const structuredData = [itemListSchema, breadcrumbSchema];

  return (
    <ComprehensiveSEO
      title={title}
      description={description}
      canonicalUrl={`${baseUrl}/jobs`}
      structuredData={structuredData}
      tags={[
        'beauty jobs',
        'nail technician jobs',
        'hair stylist jobs', 
        'barber jobs',
        'beauty careers',
        'salon opportunities',
        ...(category ? [category] : []),
        ...(location ? [location.toLowerCase()] : [])
      ]}
    />
  );
};

export default JobsPageSEO;