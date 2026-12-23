import React from 'react';
import { Helmet } from 'react-helmet-async';

/**
 * Reusable SEOHead component for dynamic page metadata and JSON-LD schema injection.
 */
const SEOHead = ({
  title = 'Eco Green Garden | Premium Landscape Architecture & Botanical Nursery',
  description = 'Eco Green Garden is a premier horticultural & landscape architecture firm in Uttar Pradesh, specializing in terrace gardens, villa landscaping, drip irrigation, vertical gardens, and wholesale plant supply.',
  keywords = 'landscape architecture, garden design, terrace garden, lawn care, drip irrigation, vertical garden, wholesale plants, Gajraula, Amroha, Delhi NCR, Eco Green Garden',
  canonicalUrl = 'https://ecogreengarden.in',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  ogImage = 'https://ecogreengarden.in/webLogo1.png',
  ogType = 'website',
  ogTitle = '',
  ogDescription = '',
  twitterCard = 'summary_large_image',
  twitterTitle = '',
  twitterDescription = '',
  articlePublishedTime = '',
  articleModifiedTime = '',
  articleAuthor = '',
  articleSection = '',
  articleTags = [],
  schemaData = null,
}) => {
  const siteName = 'Eco Green Garden';
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
  const resolvedOgTitle = ogTitle || fullTitle;
  const resolvedOgDescription = ogDescription || description;
  const resolvedTwitterTitle = twitterTitle || resolvedOgTitle;
  const resolvedTwitterDescription = twitterDescription || resolvedOgDescription;
  const resolvedRobots = robots
    ? (robots.includes('max-image-preview') || robots.includes('noindex')
        ? robots
        : `${robots}, max-image-preview:large, max-snippet:-1, max-video-preview:-1`)
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const schemas = schemaData
    ? (Array.isArray(schemaData) ? schemaData.filter(Boolean) : [schemaData])
    : [];

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="robots" content={resolvedRobots} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:site_name" content={siteName} />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={resolvedOgTitle} />
      <meta property="og:description" content={resolvedOgDescription} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta property="og:url" content={canonicalUrl} />

      {/* Article-specific Open Graph tags */}
      {ogType === 'article' && articlePublishedTime && (
        <meta property="article:published_time" content={articlePublishedTime} />
      )}
      {ogType === 'article' && articleModifiedTime && (
        <meta property="article:modified_time" content={articleModifiedTime} />
      )}
      {ogType === 'article' && articleAuthor && (
        <meta property="article:author" content={articleAuthor} />
      )}
      {ogType === 'article' && articleSection && (
        <meta property="article:section" content={articleSection} />
      )}
      {ogType === 'article' &&
        Array.isArray(articleTags) &&
        articleTags.map((tag, idx) => (
          <meta key={`${tag}-${idx}`} property="article:tag" content={tag} />
        ))}

      {/* Twitter / X Card */}
      <meta name="twitter:card" content={twitterCard || 'summary_large_image'} />
      <meta name="twitter:title" content={resolvedTwitterTitle} />
      <meta name="twitter:description" content={resolvedTwitterDescription} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}

      {/* JSON-LD Structured Data Schema(s) */}
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export default SEOHead;
