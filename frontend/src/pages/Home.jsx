import React from 'react';
import Hero from '../components/Hero';
import WhyChooseUs from '../components/WhyChooseUs';
import CustomerReviews from '../components/CustomerReviews';
import BestSeller from '../components/BestSeller';
import OurPolicy from '../components/OurPolicy';
import NewsletterBox from '../components/NewsletterBox';
import LatestArrival from '../components/LatestArrival';
import AboutUs from '../components/AboutUs';
import SEOHead from '../components/SEOHead';

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": "https://ecogreengarden.com/#organization",
      "name": "Eco Green Garden",
      "url": "https://ecogreengarden.com",
      "logo": "https://ecogreengarden.com/webLogo1.png",
      "image": "https://ecogreengarden.com/webLogo1.png",
      "description": "Eco Green Garden is a premier horticultural nursery & landscape architecture firm in Amroha and Gajraula, Uttar Pradesh. Specializing in terrace gardens, villa landscaping, drip irrigation, vertical living walls, and wholesale plants across Delhi NCR.",
      "telephone": "+919760500048",
      "email": "contact@ecogreengarden.com",
      "priceRange": "₹₹",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "City Yaqoobpur",
        "addressLocality": "Amroha",
        "addressRegion": "Uttar Pradesh",
        "postalCode": "244241",
        "addressCountry": "IN"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 28.804,
        "longitude": 78.468
      },
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "00:00",
        "closes": "23:59"
      }
    }
  ]
};

const Home = () => {
  return (
    <div>
      <SEOHead
        title="Eco Green Garden | Premier Landscape Architecture & Botanical Nursery"
        description="Eco Green Garden offers expert landscape architecture, terrace gardens, villa landscaping, automated drip irrigation, vertical living walls, and wholesale nursery plant supply in Amroha, Gajraula, Moradabad & Delhi NCR."
        keywords="Eco Green Garden, landscape architecture, garden design, terrace garden, lawn care, drip irrigation, vertical garden, plant nursery Gajraula, nursery Amroha, Delhi NCR landscaping"
        canonicalUrl="https://ecogreengarden.com"
        schemaData={homeSchema}
      />
      <Hero />
      <AboutUs/>
      <WhyChooseUs/>
      <LatestArrival />
      <CustomerReviews />
      <BestSeller/>
      <OurPolicy/>
      <NewsletterBox/>
    </div>
  );
};

export default Home;
