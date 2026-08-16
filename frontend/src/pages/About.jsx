import React from 'react';
import { assets } from '../assets/assets';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, Award, ShieldCheck, HeartHandshake, Truck } from 'lucide-react';
import SEOHead from '../components/SEOHead';

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "name": "About Eco Green Garden",
  "url": "https://ecogreengarden.com/about",
  "description": "Learn about Eco Green Garden's legacy in landscape architecture, botanical nursery operations, organic plant cultivation, and wholesale distribution in Uttar Pradesh and Delhi NCR.",
  "publisher": {
    "@type": "Organization",
    "name": "Eco Green Garden",
    "url": "https://ecogreengarden.com",
    "logo": "https://ecogreengarden.com/webLogo1.png"
  }
};

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#f9faf7] text-[#191c1b] font-['Work_Sans'] selection:bg-[#b0cfad]">
      {/* Dynamic SEO Head Integration */}
      <SEOHead
        title="About Us | Landscape Architects & Nursery Specialists | Eco Green Garden"
        description="Discover Eco Green Garden's story, horticultural expertise, and certified landscape architecture services in Amroha, Gajraula, Moradabad & Delhi NCR."
        keywords="about Eco Green Garden, landscape architecture company, botanical nursery UP, plant nursery Gajraula, nursery Amroha, certified horticulturists"
        canonicalUrl="https://ecogreengarden.com/about"
        schemaData={aboutSchema}
      />

      <main>
        {/* Hero Section */}
        <section 
          className="relative h-[500px] sm:h-[600px] flex items-center justify-center text-center px-4 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(rgba(6, 27, 14, 0.55), rgba(6, 27, 14, 0.55)), url(${assets.About1})`
          }}
        >
          <div className="max-w-4xl mx-auto space-y-6">
            <span className="inline-block px-4 py-1.5 bg-[#ccebc7] text-[#07200b] rounded-full text-xs font-bold uppercase tracking-widest shadow-sm">
              Established 2021 • Amroha, Uttar Pradesh
            </span>
            <h1 className="text-4xl sm:text-6xl leading-[1.1] font-semibold tracking-tight font-['EB_Garamond'] text-white">
              Nurturing Botanical Growth & Architectural Excellence
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-white/90 max-w-2xl mx-auto font-light">
              Eco Green Garden is more than just a plant nursery; we are a dedicated landscape engineering firm and botanical supply institution committed to environmental stewardship.
            </p>
          </div>
        </section>

        {/* Our Story & E-E-A-T History */}
        <section className="py-16 md:py-24 px-4 md:px-12 max-w-[1280px] mx-auto overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 flex items-center gap-1.5">
                  <Award size={16} /> Horticultural Mastery & Heritage
                </span>
                <h2 className="text-3xl sm:text-5xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                  A Vision Rooted in Quality & Science
                </h2>
                <div className="w-20 h-1 bg-[#4a6549] rounded-full"></div>
              </div>
              <p className="text-base sm:text-lg leading-relaxed text-[#434843] font-light">
                Founded in the fertile belt of Amroha and Gajraula in 2021, Eco Green Garden was created to bridge the gap between commercial plant procurement, architectural landscape planning, and sustainable organic horticulture.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-[#434843] font-light">
                Our operations align with research recommendations from the{' '}
                <a
                  href="https://icar.org.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-800 font-semibold underline hover:text-emerald-600 inline-flex items-center gap-0.5"
                >
                  Indian Council of Agricultural Research (ICAR) <ExternalLink size={12} />
                </a>{' '}
                and the{' '}
                <a
                  href="http://nhb.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-800 font-semibold underline hover:text-emerald-600 inline-flex items-center gap-0.5"
                >
                  National Horticulture Board (NHB) <ExternalLink size={12} />
                </a>. We ensure every plant specimen undergoes deep-root conditioning, soil pH optimization, and anti-pest inoculation before site deployment.
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-5 bg-[#edeeeb] rounded-2xl border border-[#c3c8c1]/40">
                  <span className="text-3xl sm:text-4xl font-['EB_Garamond'] font-semibold text-[#061b0e] block">5+</span>
                  <p className="text-xs font-semibold text-[#434843] uppercase tracking-wider mt-1">Years Landscape Experience</p>
                </div>
                <div className="p-5 bg-[#edeeeb] rounded-2xl border border-[#c3c8c1]/40">
                  <span className="text-3xl sm:text-4xl font-['EB_Garamond'] font-semibold text-[#061b0e] block">50k+</span>
                  <p className="text-xs font-semibold text-[#434843] uppercase tracking-wider mt-1">Acclimatized Plants Shipped</p>
                </div>
              </div>
            </div>
            
            <div className="relative group">
              <div className="absolute -inset-4 bg-[#ccebc7]/40 rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity"></div>
              <img
                src={assets.About2}
                alt="Eco Green Garden nursery team and landscape architects"
                className="relative rounded-2xl shadow-2xl w-full h-[400px] sm:h-[500px] object-cover"
              />
            </div>
          </div>
        </section>

        {/* Commitment & Core Values */}
        <section className="bg-[#f3f4f1] py-16 md:py-24">
          <div className="px-4 md:px-12 max-w-[1280px] mx-auto">
            <div className="text-center mb-14 space-y-3">
              <h2 className="text-3xl sm:text-4xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                Our Core Pillars of Excellence
              </h2>
              <p className="text-base text-[#434843] max-w-2xl mx-auto font-light">
                We maintain strict quality control across every phase of plant cultivation and landscape architecture.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Pillar 1 */}
              <div className="bg-[#f9faf7] p-8 rounded-2xl space-y-4 transition-all duration-300 hover:-translate-y-1 shadow-xs border border-stone-200">
                <div className="w-12 h-12 rounded-full bg-[#ccebc7] flex items-center justify-center text-[#07200b]">
                  <ShieldCheck size={24} />
                </div>
                <h3 className="text-xl font-['EB_Garamond'] font-semibold text-[#061b0e]">Strict Quality Inoculation</h3>
                <p className="text-xs sm:text-sm text-[#434843] leading-relaxed">
                  Every plant in our nursery undergoes health checks for root-rot, fungal resilience, and leaf foliage vigor before being dispatched.
                </p>
              </div>

              {/* Pillar 2 */}
              <div className="bg-[#f9faf7] p-8 rounded-2xl space-y-4 transition-all duration-300 hover:-translate-y-1 shadow-xs border border-stone-200">
                <div className="w-12 h-12 rounded-full bg-[#ffdbcc] flex items-center justify-center text-[#2c160b]">
                  <HeartHandshake size={24} />
                </div>
                <h3 className="text-xl font-['EB_Garamond'] font-semibold text-[#061b0e]">Trade & B2B Partnerships</h3>
                <p className="text-xs sm:text-sm text-[#434843] leading-relaxed">
                  We are a trusted wholesale partner to landscape architects, estate managers, real estate builders, and plant nurseries across India.
                </p>
              </div>

              {/* Pillar 3 */}
              <div className="bg-[#f9faf7] p-8 rounded-2xl space-y-4 transition-all duration-300 hover:-translate-y-1 shadow-xs border border-stone-200">
                <div className="w-12 h-12 rounded-full bg-[#d0e9d4] flex items-center justify-center text-[#0b2013]">
                  <Truck size={24} />
                </div>
                <h3 className="text-xl font-['EB_Garamond'] font-semibold text-[#061b0e]">Pan-India Logistics & Supply</h3>
                <p className="text-xs sm:text-sm text-[#434843] leading-relaxed">
                  Our specialized plant transportation networks deliver fresh, healthy nursery stock directly to project sites with zero damage.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Services Bento Grid Section */}
        <section className="py-16 md:py-24 px-4 md:px-12 max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">What We Do</span>
              <h2 className="text-3xl sm:text-4xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                Professional Horticultural Solutions
              </h2>
            </div>
            <Link 
              to="/services" 
              className="text-xs font-bold uppercase tracking-widest text-[#4a6549] hover:text-emerald-950 flex items-center gap-1 border-b border-[#4a6549] pb-1 transition-colors"
            >
              Explore All 18 Services →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-auto md:h-[520px]">
            {/* Bento Block 1 */}
            <div className="md:col-span-2 md:row-span-2 relative group overflow-hidden rounded-2xl bg-stone-900 h-[280px] md:h-auto">
              <img 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80" 
                src={assets.About3} 
                alt="Wholesale Plant Supply"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061b0e]/90 via-[#061b0e]/40 to-transparent flex flex-col justify-end p-6 text-white">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#ccebc7] mb-1">Wholesale Distribution</span>
                <h3 className="text-2xl font-['EB_Garamond'] font-semibold mb-1">Bulk Nursery Supply</h3>
                <p className="text-xs text-stone-300 font-light">High-volume plant supply for commercial developments, municipal parks, and estate gardens.</p>
              </div>
            </div>

            {/* Bento Block 2 */}
            <div className="md:col-span-2 relative group overflow-hidden rounded-2xl bg-stone-900 h-[200px] md:h-auto">
              <img 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80" 
                src={assets.About4} 
                alt="Landscape Architecture"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061b0e]/90 via-[#061b0e]/30 to-transparent flex flex-col justify-end p-6 text-white">
                <h3 className="text-xl font-['EB_Garamond'] font-semibold mb-1">Landscape Engineering</h3>
                <p className="text-xs text-stone-300 font-light">Master planning, 3D renderings, and hardscape construction.</p>
              </div>
            </div>

            {/* Bento Block 3 */}
            <div className="md:col-span-1 relative overflow-hidden rounded-2xl bg-[#ccebc7] h-[140px] md:h-auto flex items-center justify-center p-6 text-center text-[#07200b]">
              <div>
                <h3 className="text-base font-bold font-serif mb-1">Nursery Advisory</h3>
                <p className="text-[11px] opacity-85">Expert soil & plant consultation.</p>
              </div>
            </div>

            {/* Bento Block 4 */}
            <div className="md:col-span-1 relative overflow-hidden rounded-2xl bg-[#061b0e] text-white h-[140px] md:h-auto flex items-center justify-center p-6 text-center">
              <div>
                <h3 className="text-base font-bold font-serif mb-1 text-emerald-300">24/7 Operations</h3>
                <p className="text-[11px] text-stone-300 font-light">Dedicated support for site contractors.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-24 px-4 md:px-12 bg-[#061b0e] text-white text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-['EB_Garamond'] font-semibold leading-tight">
              Ready to Collaborate with Our Experts?
            </h2>
            <p className="text-sm sm:text-base text-stone-300 font-light leading-relaxed">
              Whether you are looking for complete villa landscape architecture, terrace garden installation, or wholesale nursery supply in Uttar Pradesh or NCR, we are here for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-2">
              <button 
                onClick={() => navigate('/contact')}
                className="px-8 py-3.5 bg-[#ccebc7] text-[#07200b] rounded-full text-xs font-bold uppercase tracking-widest hover:bg-emerald-300 transition-colors shadow-lg"
              >
                Contact Our Team
              </button>
              <button 
                onClick={() => navigate('/collection')}
                className="px-8 py-3.5 border border-white/30 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
              >
                Browse Plant Collection
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default About;