import React from 'react';
import { Helmet } from 'react-helmet-async';

/**
 * Reusable SEOHead component for dynamic page metadata and JSON-LD schema injection.
 */
const SEOHead = ({
  title = 'Eco Green Garden | Premium Landscape Architecture & Botanical Nursery',
  description = 'Eco Green Garden is a premier horticultural & landscape architecture firm in Uttar Pradesh, specializing in terrace gardens, villa landscaping, drip irrigation, vertical gardens, and wholesale plant supply.',
  keywords = 'landscape architecture, garden design, terrace garden, lawn care, drip irrigation, vertical garden, wholesale plants, Gajraula, Amroha, Delhi NCR, Eco Green Garden',
  canonicalUrl = 'https://ecogreengarden.com',
  ogImage = 'https://ecogreengarden.com/webLogo1.png',
  ogType = 'website',
  schemaData = null,
}) => {
  const siteName = 'Eco Green Garden';
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:site_name" content={siteName} />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={canonicalUrl} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* JSON-LD Structured Data Schema */}
      {schemaData && (
        <script type="application/ld+json">
          {JSON.stringify(schemaData)}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;
