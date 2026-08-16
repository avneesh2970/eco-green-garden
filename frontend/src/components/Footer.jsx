import React from 'react';
import { NavLink, Link } from 'react-router-dom';

const Footer = () => {
  const links = [
    { name: 'Home', path: '/' },
    { name: 'About us', path: '/about' },
    { name: 'All Services', path: '/services' },
    { name: 'Plant Collection', path: '/collection' },
    { name: 'News & Blogs', path: '/blogs' },
    { name: 'Privacy policy', path: '/privacy' },
  ];

  const featuredServices = [
    { name: 'Landscape Architecture', path: '/services/landscape-architecture' },
    { name: 'Terrace Garden', path: '/services/terrace-garden' },
    { name: 'Drip Irrigation', path: '/services/drip-irrigation' },
    { name: 'Lawn & Turf Creation', path: '/services/lawn-turf' },
    { name: 'Vertical Gardens', path: '/services/vertical-gardens' },
    { name: 'Farmhouse & Villa Garden', path: '/services/farmhouse-villa' },
  ];

  const socialLinks = [
    {
      name: 'Facebook',
      url: 'https://www.facebook.com/share/1GjbwhuHLV/',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      )
    },
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/dc69450?utm_source=qr&igsh=MXZwNTB1b3Z4em55Yg==',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
      )
    },
    {
      name: 'YouTube',
      url: 'https://youtube.com/@ecogreengardan3390?si=dQng7WjSPJjmhWVQ',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
        </svg>
      )
    }
  ];

  return (
    <footer className='bg-[#0b2216] text-stone-300 border-t border-emerald-950 mt-0 transition-colors duration-300 font-sans'>
      <div className='max-w-7xl mx-auto px-6 pt-16 pb-16 md:pt-20 md:pb-12'>
        
        {/* Main Grid Content */}
        <div className='grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12'>
          
          {/* Brand & About Section */}
          <div className='md:col-span-4 flex flex-col gap-5'>
            <div className='flex flex-col'>
              <span className='text-2xl font-extrabold tracking-wide text-white font-serif uppercase'>
                Eco Green Garden
              </span>
              <span className='text-xs font-semibold tracking-widest uppercase text-emerald-400 mt-1'>
                Landscape Architecture & Botanical Nursery
              </span>
            </div>
            
            <p className='text-xs sm:text-sm leading-relaxed text-stone-400 max-w-sm font-light'>
              Premier horticultural design, terrace garden construction, and wholesale plant nursery in Amroha, Gajraula, Moradabad, and Delhi NCR. Delivering living botanical art engineered to last.
            </p>

            {/* Social Links Section */}
            <div className='flex flex-col gap-2.5 pt-1'>
              <span className='text-xs font-bold tracking-widest uppercase text-stone-300'>Follow Us</span>
              <div className='flex items-center gap-3'>
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow Eco Green Garden on ${social.name}`}
                    className="w-9 h-9 rounded-full bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-stone-300 hover:text-white hover:bg-emerald-700 hover:border-emerald-500 transition-all duration-300 shadow-sm"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            <div className='flex gap-3 items-center pt-1'>
              <span className='w-2 h-2 rounded-full bg-emerald-400 animate-pulse' />
              <p className='text-xs font-semibold tracking-wider uppercase text-emerald-400/90'>
                Open 24/7 Operations
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className='md:col-span-3 flex flex-col gap-4'>
            <p className='text-xs font-bold tracking-widest uppercase text-white border-b border-emerald-900/80 pb-2'>
              Navigation
            </p>
            <ul className='flex flex-col gap-2.5 text-xs sm:text-sm text-stone-400'>
              {links.map((link) => (
                <li key={link.name}>
                  <NavLink 
                    to={link.path} 
                    className={({ isActive }) => 
                      `transition-colors duration-200 block w-fit ${
                        isActive ? 'text-emerald-400 font-medium' : 'hover:text-emerald-300 text-stone-400'
                      }`
                    }
                  >
                    {link.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Featured Services Internal Links */}
          <div className='md:col-span-3 flex flex-col gap-4'>
            <p className='text-xs font-bold tracking-widest uppercase text-white border-b border-emerald-900/80 pb-2'>
              Core Services
            </p>
            <ul className='flex flex-col gap-2.5 text-xs sm:text-sm text-stone-400'>
              {featuredServices.map((service) => (
                <li key={service.name}>
                  <Link 
                    to={service.path} 
                    className="hover:text-emerald-300 transition-colors duration-200 block w-fit"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Section */}
          <div className='md:col-span-2 flex flex-col gap-4'>
            <p className='text-xs font-bold tracking-widest uppercase text-white border-b border-emerald-900/80 pb-2'>
              Get In Touch
            </p>
            <ul className='flex flex-col gap-2.5 text-xs text-stone-400'>
              <li>
                <a href="tel:+919760500048" className='hover:text-emerald-300 font-semibold transition-colors duration-200'>
                  +91 97605 00048
                </a>
              </li>
              <li>
                <a href="mailto:contact@ecogreengarden.com" className='hover:text-emerald-300 transition-colors duration-200 underline underline-offset-4 decoration-emerald-800'>
                  contact@ecogreengarden.com
                </a>
              </li>
              <li className='text-stone-400 leading-relaxed pt-1'>
                City Yaqoobpur<br />
                District Amroha<br />
                Uttar Pradesh 244241, India
              </li>
            </ul>
          </div>

        </div>

        {/* Divider & Copyright */}
        <div className='pt-8 border-t border-emerald-900/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs tracking-wide text-stone-500'>
          <p>© 2026 ecogreengarden.com. All Rights Reserved.</p>
          <div className='flex gap-6 opacity-85'>
            <Link to="/privacy" className='hover:text-stone-300 cursor-pointer transition-colors'>Privacy Policy</Link>
            <span className='hover:text-stone-300 cursor-pointer transition-colors'>Terms of Service</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;