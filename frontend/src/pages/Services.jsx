import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, CheckCircle } from 'lucide-react';
import { servicesList } from '../assets/assets';
import SEOHead from '../components/SEOHead';

const Services = () => {
  const [isMounted, setIsMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Construct JSON-LD Schema for the 18 Services catalog
  const servicesCatalogSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Eco Green Garden Horticultural & Landscape Services",
    "description": "Comprehensive landscape architecture, terrace gardening, lawn turf creation, drip irrigation, and corporate landscape solutions in Uttar Pradesh and Delhi NCR.",
    "itemListElement": servicesList.map((service, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Service",
        "@id": `https://ecogreengarden.com/services/${service.id}`,
        "name": service.title,
        "description": service.description,
        "url": `https://ecogreengarden.com/services/${service.id}`,
        "provider": {
          "@type": "LocalBusiness",
          "name": "Eco Green Garden"
        }
      }
    }))
  };

  return (
    <section className="bg-[#f5f7f4] py-12 px-4 sm:px-8 lg:px-16 min-h-screen flex flex-col justify-center overflow-hidden font-['Work_Sans'] text-stone-800">
      {/* Dynamic SEO Head Integration */}
      <SEOHead
        title="Landscape Architecture & Garden Services | Eco Green Garden"
        description="Explore 18 professional horticultural services by Eco Green Garden: Terrace gardens, villa landscape design, drip irrigation, vertical living walls, turf laying & maintenance across Amroha, Gajraula & NCR."
        keywords="landscape architecture, terrace garden design, lawn care, drip irrigation, vertical garden, villa landscaping, commercial garden maintenance, Gajraula, Amroha, Delhi NCR"
        canonicalUrl="https://ecogreengarden.com/services"
        schemaData={servicesCatalogSchema}
      />

      <div className="mx-auto w-full max-w-7xl">
        {/* Header Section */}
        <div className={`transition-all duration-1000 ease-out ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12 md:mb-16 gap-4 md:gap-5">
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-emerald-800 font-bold bg-emerald-100/80 px-4 py-2 rounded-full w-fit flex items-center gap-1.5 shadow-2xs">
              <Sparkles size={14} className="text-emerald-700" />
              18 Specialized Horticultural & Engineering Services
            </span>

            <h1 className="mt-2 text-3xl sm:text-6xl font-light text-[#061b0e] tracking-tight font-['EB_Garamond'] leading-[1.15]">
              Expert Landscape Architecture & <span className="font-semibold italic text-emerald-900">Garden Engineering</span>
            </h1>

            <p className="text-sm sm:text-base text-[#434843] max-w-2xl leading-relaxed font-light mt-1">
              From high-altitude urban terrace retreats and automated drip networks to sprawling villa gardens and corporate green plazas, our certified landscape architects deliver long-lasting botanical excellence across Amroha, Gajraula, Moradabad, and Delhi NCR.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-emerald-900 font-medium pt-2">
              <span className="flex items-center gap-1.5"><ShieldCheck size={16} className="text-emerald-700" /> 15+ Years Mastery</span>
              <span className="flex items-center gap-1.5"><CheckCircle size={16} className="text-emerald-700" /> 100% Eco-Friendly Materials</span>
              <span className="flex items-center gap-1.5"><Sparkles size={16} className="text-emerald-700" /> Custom 3D Masterplans</span>
            </div>
          </div>
        </div>

        {/* 18 Services Grid Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {servicesList.map((service, index) => (
            <div
              key={service.id}
              className={`transition-all duration-700 ease-out ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: isMounted ? '0ms' : `${index * 30}ms` }}
            >
              <div
                onClick={() => navigate(`/services/${service.id}`)}
                className="relative overflow-hidden h-[220px] md:h-[280px] rounded-2xl flex flex-col justify-end cursor-pointer group shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.99] transition-all duration-300 ease-out will-change-transform bg-stone-900 border border-stone-200"
              >
                <img 
                  src={service.image} 
                  alt={service.title} 
                  className="absolute inset-0 w-full h-full object-cover z-0 transition-transform duration-500 ease-out group-hover:scale-105" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-transparent z-10" />
                
                <div className="p-5 md:p-6 w-full relative z-20 text-white flex flex-col justify-end h-full">
                  <div className="mb-auto pt-2">
                    <span className="text-[9px] uppercase tracking-widest text-emerald-400 font-bold bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-800/60">
                      Service 0{index + 1}
                    </span>
                  </div>

                  <h2 className="text-xl md:text-2xl font-semibold font-['EB_Garamond'] transition-colors duration-200 group-hover:text-[#ccebc7] leading-snug">
                    {service.title}
                  </h2>
                  <p className="text-white/80 text-xs mt-1.5 md:mt-2 line-clamp-2 leading-relaxed font-light">
                    {service.description}
                  </p>
                  
                  {/* Explore button indicator */}
                  <div className="mt-3 md:mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-[11px] md:text-xs font-bold uppercase tracking-widest text-[#ccebc7] flex items-center gap-2 group-hover:text-emerald-300 transition-colors">
                      View Service Details <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;