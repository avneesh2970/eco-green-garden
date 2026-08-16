import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle, 
  ExternalLink, 
  Layers, 
  Compass, 
  ChevronDown,
  Calendar,
  PhoneCall,
  Award,
  ShieldCheck,
  Leaf
} from "lucide-react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { servicesList } from "../assets/assets";
import SEOHead from "./SEOHead";

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Find the service matching the route ID
  const service = servicesList.find((s) => s.id === id);

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f5f7f4] p-4 text-center">
        <SEOHead title="Service Not Found | Eco Green Garden" />
        <h2 className="text-2xl font-serif text-emerald-950 font-bold mb-2">Service Not Found</h2>
        <p className="text-stone-600 mb-6 text-sm">The requested horticultural service could not be located.</p>
        <button 
          onClick={() => navigate("/services")} 
          className="px-6 py-2.5 bg-emerald-700 text-white rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-emerald-800 transition-colors shadow-md"
        >
          Return to All Services
        </button>
      </div>
    );
  }

  // Related services list resolution
  const relatedServicesData = (service.relatedServices || [])
    .map((relId) => servicesList.find((s) => s.id === relId))
    .filter(Boolean);

  // Construct JSON-LD Schema.org for Service & FAQPage
  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `https://ecogreengarden.com/services/${service.id}#service`,
        "name": service.title,
        "serviceType": service.title,
        "description": service.longDescription || service.description,
        "provider": {
          "@type": "LocalBusiness",
          "name": "Eco Green Garden",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "City Yaqoobpur",
            "addressLocality": "Amroha",
            "addressRegion": "Uttar Pradesh",
            "postalCode": "244241",
            "addressCountry": "IN"
          },
          "telephone": "+919760500048",
          "url": "https://ecogreengarden.com"
        },
        "areaServed": ["Amroha", "Gajraula", "Moradabad", "Delhi NCR", "Uttar Pradesh"],
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "Landscape & Horticultural Services",
          "itemListElement": (service.highlights || []).map((h, i) => ({
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": h
            }
          }))
        }
      },
      {
        "@type": "FAQPage",
        "@id": `https://ecogreengarden.com/services/${service.id}#faq`,
        "mainEntity": (service.faqs || []).map((faq) => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer
          }
        }))
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://ecogreengarden.com/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Services",
            "item": "https://ecogreengarden.com/services"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": service.title,
            "item": `https://ecogreengarden.com/services/${service.id}`
          }
        ]
      }
    ]
  };

  const toggleFaq = (idx) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  return (
    <div className="bg-[#f7f9f6] text-stone-800 min-h-screen selection:bg-emerald-200 font-sans">
      {/* Dynamic SEO Head Integration */}
      <SEOHead
        title={`${service.title} | Eco Green Garden`}
        description={service.metaDescription || service.description}
        keywords={service.keywords || `${service.title}, garden design, landscape architecture, Eco Green Garden`}
        canonicalUrl={`https://ecogreengarden.com/services/${service.id}`}
        ogImage={service.image}
        schemaData={schemaData}
      />

      {/* Top Header & Breadcrumb Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-emerald-900/10 py-3.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate("/services")}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wider text-emerald-900 hover:text-emerald-700 transition-colors uppercase"
          >
            <ArrowLeft size={16} /> All Services
          </button>

          {/* Breadcrumbs */}
          <nav className="hidden md:flex items-center gap-2 text-xs text-stone-500 font-medium">
            <Link to="/" className="hover:text-emerald-800 transition-colors">Home</Link>
            <span>/</span>
            <Link to="/services" className="hover:text-emerald-800 transition-colors">Services</Link>
            <span>/</span>
            <span className="text-emerald-900 font-semibold truncate max-w-[200px]">{service.title}</span>
          </nav>

          <button
            onClick={() => navigate("/contact")}
            className="bg-emerald-800 hover:bg-emerald-900 text-white text-[11px] sm:text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full transition-all duration-200 shadow-sm"
          >
            Request Quote
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-[#061b0e] text-white py-12 md:py-20 px-4 sm:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-25 z-0">
          <img src={service.image} alt={service.title} className="w-full h-full object-cover blur-sm" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#061b0e] via-[#061b0e]/80 to-transparent z-0" />

        <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 bg-emerald-900/80 border border-emerald-400/30 px-3.5 py-1.5 rounded-full text-emerald-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest">
              <Sparkles size={12} className="text-emerald-400" />
              Certified Horticultural Standards
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-light text-stone-100 tracking-tight leading-[1.15]">
              {service.title}
            </h1>

            <p className="text-emerald-200/90 text-sm sm:text-base md:text-lg font-light leading-relaxed max-w-2xl">
              {service.tagline || service.description}
            </p>

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <button
                onClick={() => navigate("/contact")}
                className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold uppercase tracking-widest text-xs px-7 py-3.5 rounded-full transition-all duration-200 shadow-lg shadow-emerald-500/20"
              >
                Schedule Site Consultation ✦
              </button>
              <a
                href="tel:+919760500048"
                className="inline-flex items-center gap-2 border border-white/20 hover:bg-white/10 text-stone-200 text-xs font-semibold px-5 py-3 rounded-full transition-colors"
              >
                <PhoneCall size={14} className="text-emerald-400" /> +91 97605 00048
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-emerald-500/30 group">
              <img
                src={service.image}
                alt={service.title}
                className="w-full h-[280px] sm:h-[380px] object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent text-xs text-stone-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <ShieldCheck size={14} /> Quality Assured
                </span>
                <span className="text-[10px] text-stone-400">Pan-India Delivery & Execution</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-12 md:py-16 space-y-16">
        
        {/* E-E-A-T Comprehensive Overview Section */}
        <section className="bg-white rounded-3xl p-6 sm:p-10 border border-emerald-900/10 shadow-sm space-y-6">
          <div className="flex items-center gap-2 text-emerald-800 text-xs uppercase font-bold tracking-widest">
            <Award size={16} /> Horticultural Engineering & Design Philosophy
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif text-emerald-950 font-medium">
            Excellence in {service.title}
          </h2>
          <div className="prose prose-emerald max-w-none text-stone-700 text-sm sm:text-base leading-relaxed space-y-4">
            <p>{service.longDescription || service.description}</p>
            {service.climateConsiderations && (
              <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/60 flex items-start gap-3 text-xs sm:text-sm text-emerald-900 mt-4">
                <Leaf size={18} className="text-emerald-700 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block mb-1 uppercase tracking-wider text-[11px] text-emerald-950">Climate Adaptability & Environmental Resilience:</span>
                  {service.climateConsiderations}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4-Phase Execution Process Workflow */}
        {service.process && service.process.length > 0 && (
          <section className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">Standard Operating Procedure</span>
              <h2 className="text-2xl sm:text-4xl font-serif text-emerald-950 font-medium">Our Step-by-Step Execution Workflow</h2>
              <p className="text-xs sm:text-sm text-stone-600">Every project undergoes meticulous quality assurance from initial soil survey to final establishment.</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {service.process.map((stepText, idx) => {
                const parts = stepText.split(":");
                const stepTitle = parts[0];
                const stepDesc = parts.slice(1).join(":");

                return (
                  <div key={idx} className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm flex flex-col justify-between hover:border-emerald-300 hover:shadow-md transition-all">
                    <div className="space-y-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-900 font-bold text-sm flex items-center justify-center border border-emerald-300/50">
                        0{idx + 1}
                      </div>
                      <h3 className="font-semibold text-emerald-950 text-base font-serif">{stepTitle}</h3>
                      <p className="text-xs text-stone-600 leading-relaxed">{stepDesc || stepText}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Specifications & Highlights */}
        {service.highlights && service.highlights.length > 0 && (
          <section className="bg-[#0b2216] text-white rounded-3xl p-6 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-900 pb-6">
              <div>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest text-emerald-400 font-bold">Key Benefits & Technical Features</span>
                <h2 className="text-2xl sm:text-3xl font-serif font-light text-stone-100 mt-1">What Sets Our Service Apart</h2>
              </div>
              <button
                onClick={() => navigate("/contact")}
                className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-full transition-colors w-fit"
              >
                Inquire Now
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {service.highlights.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-emerald-950/60 p-4 rounded-xl border border-emerald-800/40">
                  <CheckCircle2 size={18} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-stone-200 font-medium leading-snug">{item}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Structured FAQ Section with Accordion */}
        {service.faqs && service.faqs.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase tracking-widest">
              <HelpCircle size={16} /> Frequently Asked Questions
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif text-emerald-950 font-medium">Expert Answers & Guidelines</h2>

            <div className="space-y-3">
              {service.faqs.map((faq, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-stone-200 overflow-hidden transition-colors">
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-emerald-950 text-sm sm:text-base hover:bg-stone-50"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={18} className={`text-emerald-700 transition-transform duration-200 ${openFaqIndex === idx ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaqIndex === idx && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-3 bg-stone-50/50">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Outbound Authoritative Links (E-E-A-T External Citations) */}
        {service.authoritativeLinks && service.authoritativeLinks.length > 0 && (
          <section className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-200/50 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-900">
              <ExternalLink size={14} /> Authoritative Botanical References & Research Standards
            </div>
            <p className="text-xs text-stone-600">Our horticultural practices align with recognized international and national agricultural standards:</p>
            <div className="flex flex-wrap gap-3">
              {service.authoritativeLinks.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-white text-emerald-900 hover:text-emerald-700 border border-emerald-200 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors shadow-2xs"
                >
                  <span>{link.title}</span>
                  <ExternalLink size={12} className="opacity-60" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Internal Cross-Linking to Related Services */}
        {relatedServicesData.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">Complementary Solutions</span>
                <h2 className="text-xl sm:text-3xl font-serif text-emerald-950 font-medium mt-1">Explore Related Services</h2>
              </div>
              <Link to="/services" className="text-xs font-bold uppercase tracking-wider text-emerald-800 hover:underline">
                View All Services →
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedServicesData.map((relService) => (
                <Link
                  key={relService.id}
                  to={`/services/${relService.id}`}
                  className="group bg-white rounded-2xl p-4 border border-stone-200 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <img src={relService.image} alt={relService.title} className="w-full h-28 object-cover rounded-xl group-hover:scale-102 transition-transform" />
                    <h3 className="font-semibold text-emerald-950 text-sm font-serif group-hover:text-emerald-700 transition-colors">{relService.title}</h3>
                    <p className="text-xs text-stone-500 line-clamp-2">{relService.description}</p>
                  </div>
                  <span className="mt-3 text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                    Read Details →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* High-Converting CTA Banner */}
        <section className="bg-gradient-to-r from-emerald-900 to-[#061b0e] text-white rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-xl">
          <h2 className="text-2xl sm:text-4xl font-serif font-light text-stone-100">
            Ready to Transform Your Outdoor Landscape?
          </h2>
          <p className="text-stone-300 text-xs sm:text-sm max-w-xl mx-auto font-light leading-relaxed">
            Contact our horticultural specialists today for site audits, masterplan consultations, and custom project estimation across Amroha, Gajraula, NCR, and Uttar Pradesh.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-2">
            <button
              onClick={() => navigate("/contact")}
              className="bg-emerald-400 hover:bg-emerald-300 text-emerald-950 text-xs font-bold uppercase tracking-widest px-8 py-3.5 rounded-full transition-all shadow-lg"
            >
              Get Free Site Estimate ✦
            </button>
            <button
              onClick={() => navigate("/services")}
              className="border border-white/30 hover:bg-white/10 text-stone-200 text-xs font-bold uppercase tracking-widest px-8 py-3.5 rounded-full transition-colors"
            >
              Browse All 18 Services
            </button>
          </div>
        </section>

      </main>

      {/* Simplified Footer Navigation */}
      <footer className="bg-[#0b2216] text-stone-400 text-xs py-8 border-t border-emerald-950">
        <div className="max-w-6xl mx-auto px-4 text-center space-y-3">
          <p>© 2026 Eco Green Garden. Professional Landscape Architecture & Nursery Operations in Uttar Pradesh & Delhi NCR.</p>
          <div className="flex justify-center gap-6 text-stone-500">
            <Link to="/" className="hover:text-stone-300">Home</Link>
            <Link to="/services" className="hover:text-stone-300">Services</Link>
            <Link to="/about" className="hover:text-stone-300">About</Link>
            <Link to="/blogs" className="hover:text-stone-300">Blog</Link>
            <Link to="/contact" className="hover:text-stone-300">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}