import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Home, Compass, ArrowLeft, Sprout, Search, Leaf } from 'lucide-react';
import SEOHead from '../components/SEOHead';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-stone-800 flex flex-col justify-between font-sans relative overflow-hidden selection:bg-emerald-200">
      {/* Dynamic SEO Metadata for 404 Page */}
      <SEOHead
        title="404 - Page Not Found | Eco Green Garden"
        description="The page you are looking for does not exist or has been moved. Explore Eco Green Garden services, plant collection, or return to home."
        keywords="404, page not found, Eco Green Garden"
      />

      {/* Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-emerald-300/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-600/10 blur-[150px] pointer-events-none" />

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-16 relative z-10">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          
          {/* Top Badge */}
          <div className="inline-flex items-center gap-2 bg-emerald-100/80 border border-emerald-300/50 text-emerald-900 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-2xs">
            <Sprout size={14} className="text-emerald-700" /> 404 — Page Not Found
          </div>

          {/* Large 404 Number Header */}
          <div className="relative">
            <h1 className="text-8xl sm:text-9xl font-serif font-light text-emerald-950/20 tracking-tighter select-none">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl sm:text-4xl font-serif text-emerald-950 font-normal">
                Lost in the <span className="italic font-semibold text-emerald-800">Garden?</span>
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-stone-600 text-sm sm:text-base max-w-md mx-auto leading-relaxed font-light">
            The page you are looking for might have been moved, renamed, or no longer exists in our botanical directory.
          </p>

          {/* Action Button Group */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-2">
            <button
              onClick={() => navigate('/')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold uppercase tracking-widest px-7 py-3.5 rounded-full transition-all shadow-md hover:shadow-lg active:scale-98"
            >
              <Home size={16} /> Return to Home
            </button>

            <button
              onClick={() => navigate('/services')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-stone-100 text-emerald-950 border border-stone-300 text-xs font-bold uppercase tracking-widest px-7 py-3.5 rounded-full transition-all shadow-2xs"
            >
              <Compass size={16} className="text-emerald-700" /> Explore Services
            </button>
          </div>

          {/* Useful Internal Navigation Links */}
          <div className="pt-8 border-t border-stone-200/80">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-4">Or try visiting these popular sections:</p>
            <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-emerald-900">
              <Link to="/collection" className="hover:text-emerald-700 underline underline-offset-4 decoration-emerald-300">Plant Collection</Link>
              <span>•</span>
              <Link to="/about" className="hover:text-emerald-700 underline underline-offset-4 decoration-emerald-300">About Us</Link>
              <span>•</span>
              <Link to="/blogs" className="hover:text-emerald-700 underline underline-offset-4 decoration-emerald-300">Gardening Journal</Link>
              <span>•</span>
              <Link to="/contact" className="hover:text-emerald-700 underline underline-offset-4 decoration-emerald-300">Contact Us</Link>
            </div>
          </div>

        </div>
      </main>

     
    </div>
  );
};

export default NotFound;
