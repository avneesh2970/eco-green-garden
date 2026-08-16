import React, { useState, useEffect } from 'react';
import { assets } from '../assets/assets';
import NewsletterBox from '../components/NewsletterBox';
import SEOHead from '../components/SEOHead';
import {
  Leaf,
  User,
  Mail,
  Phone,
  MapPin,
  MessageSquare,
  Loader2,
  Send,
  Clock,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { toast } from 'react-toastify';

const contactSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": "https://ecogreengarden.com/contact#webpage",
      "url": "https://ecogreengarden.com/contact",
      "name": "Contact Eco Green Garden",
      "description": "Get in touch with Eco Green Garden for landscape architecture consultations, terrace garden design estimates, and wholesale plant procurement."
    },
    {
      "@type": "LocalBusiness",
      "@id": "https://ecogreengarden.com/#organization",
      "name": "Eco Green Garden",
      "telephone": "+919760500048",
      "email": "contact@ecogreengarden.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "City Yaqoobpur",
        "addressLocality": "Amroha",
        "addressRegion": "Uttar Pradesh",
        "postalCode": "244241",
        "addressCountry": "IN"
      }
    }
  ]
};

const Contact = ({ plantName, onClose }) => {
  const [formData, setFormData] = useState({
    plantName: plantName || '',
    name: '',
    email: '',
    contactNumber: '',
    address: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    if (plantName) {
      setFormData(prev => ({ ...prev, plantName: plantName }));
    }
  }, [plantName]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(backendUrl + "/api/enquiry/list", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Something went wrong. Please try again.');
      }

      toast.success('Enquiry submitted successfully!');

      setFormData({
        plantName: plantName || '',
        name: '',
        email: '',
        contactNumber: '',
        address: '',
        message: ''
      });

      if (onClose) {
        onClose();
      }

    } catch (error) {
      toast.error(error.message || 'Failed to submit enquiry. Check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-slate-800 min-h-screen font-sans antialiased">
      {/* Dynamic SEO Head Integration */}
      <SEOHead
        title="Contact Us | Site Estimates & Plant Inquiry | Eco Green Garden"
        description="Contact Eco Green Garden for landscape architecture estimates, terrace garden planning, and wholesale plant inquiries in Amroha, Gajraula, Moradabad & Delhi NCR."
        keywords="contact Eco Green Garden, landscape consultation, plant enquiry, garden designer Gajraula, nursery contact Amroha"
        canonicalUrl="https://ecogreengarden.com/contact"
        schemaData={contactSchema}
      />

      {/* HERO OVERLAY */}
      <div className="relative w-full h-[85vh] flex items-center justify-start overflow-hidden">
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
          <img
            className="w-full h-full object-cover transition-transform duration-[2000ms] ease-in-out hover:scale-105"
            src={assets.contact}
            alt="Nursery Greenhouse Eco Green Garden"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40 z-10" />

        <div className="relative z-20 max-w-7xl mx-auto px-6 md:px-12 w-full space-y-8 text-white">
          <div className="space-y-4">
            <p className="text-xs font-bold tracking-[0.2em] text-emerald-400 uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Get in Touch
            </p>
            <h1 className="text-5xl md:text-7xl font-serif leading-[1.1] max-w-2xl">
              Let's grow something <br />
              <span className="italic font-normal text-emerald-300">beautiful</span> together.
            </h1>
            <p className="text-gray-300 max-w-md leading-relaxed text-lg font-light">
              Whether you're looking for a rare sapling, master landscape planning, or wholesale nursery supply, our team is open 24/7 in Amroha & Gajraula.
            </p>
          </div>

          <a
            href="tel:09760500048"
            className="inline-flex items-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-semibold tracking-wide hover:bg-emerald-500 transition-all shadow-xl hover:shadow-emerald-500/20 active:scale-95 duration-300"
          >
            <Phone className="w-5 h-5" /> +91-97605 00048
          </a>
        </div>
      </div>

      {/* DETAILS & FORM GRID */}
      <div className="bg-[#fafaf9] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Left Column: Messaging Form Card */}
          <div className="lg:col-span-7 order-2 lg:order-1 bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
            <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-6">
              <div>
                <h2 className="text-2xl font-serif text-slate-900 font-medium">Send us a Message</h2>
                <p className="text-sm text-slate-500 mt-1">Fill out the fields below and our landscape architects will reach out to you.</p>
              </div>

              {status.type && (
                <div className={`p-4 rounded-xl text-sm font-medium ${status.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}>
                  {status.message}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs uppercase font-bold tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-emerald-600" /> Service or Plant Variety Target
                </label>
                <input
                  type="text"
                  name="plantName"
                  value={formData.plantName}
                  onChange={handleChange}
                  placeholder="e.g. Terrace Garden Design, Korean Turf, Drip Irrigation..."
                  required
                  disabled={isSubmitting}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" /> Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                    disabled={isSubmitting}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all disabled:opacity-60"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="johndoe@example.com"
                    required
                    disabled={isSubmitting}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> Contact Phone Number
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  placeholder="+91 97605 00048"
                  required
                  disabled={isSubmitting}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all disabled:opacity-60"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Site or Delivery Location
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street Address, City, State, Pin Code"
                  required
                  disabled={isSubmitting}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all disabled:opacity-60"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" /> Custom Project Details / Notes
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Tell us about your project dimensions, budget, or preferred design style..."
                  required
                  disabled={isSubmitting}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all resize-none disabled:opacity-60"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-950 text-white font-medium py-3.5 px-6 rounded-xl hover:bg-emerald-900 transition-all active:scale-[0.99] flex items-center justify-center gap-2 text-sm shadow-sm tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Submitting Request...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Submit Inquiry
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Contact Info Card */}
          <div className="lg:col-span-5 order-1 lg:order-2 space-y-8 bg-white p-6 md:p-8 rounded-2xl border border-slate-200/60 shadow-sm">
            <h2 className="text-3xl font-serif text-slate-900 font-medium">Contact Information</h2>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-50 text-slate-600 rounded-xl border border-slate-100 shadow-sm">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Nursery & Head Office</p>
                  <p className="text-slate-700 font-medium mt-1 leading-relaxed text-sm">
                    City Yaqoobpur, District Amroha <br />State Uttar Pradesh 244241, India
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-50 text-slate-600 rounded-xl border border-slate-100 shadow-sm">
                  <Phone className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Direct Hotline</p>
                  <p className="text-slate-700 font-medium mt-1 text-sm">+91 97605 00048</p>
                  <p className="text-xs text-slate-400">contact@ecogreengarden.com</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100/50">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">Working Hours</p>
                  <p className="text-slate-900 font-bold mt-1 text-sm">Open 24 Hours / 7 Days a Week</p>
                  <p className="text-xs text-slate-400 mt-0.5">Providing non-stop horticultural support.</p>
                </div>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden shadow-sm h-64 bg-slate-100 border border-slate-200/60 group">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13969.870598822003!2d78.43261645000001!3d28.914234!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390b79e4bf0bcf53%3A0xe54fb72d41a7d65a!2sYaqoobpur%2C%20Uttar%20Pradesh%20244241!5e0!3m2!1sen!2sin!4v1720000000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Map of Yaqoobpur, Amroha"
                className="w-full h-full"
              />

              <div className="absolute bottom-3 right-3">
                <a
                  href="https://www.google.com/maps/place/Yaqoobpur,+Uttar+Pradesh+244241"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-white text-slate-800 font-medium px-4 py-2 rounded-lg shadow-md hover:bg-slate-50 flex items-center gap-1.5 transition-all text-xs border border-slate-200"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-600" /> View Larger Map
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>

      <section className="bg-[#f3f4f1] py-4">
        <NewsletterBox />
      </section>
    </div>
  );
};

export default Contact;