import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  User,
  Clock,
  Sprout,
  Spade,
  Leaf,
  Newspaper,
  BookOpen,
  Star,
} from 'lucide-react';
import { assets } from '../assets/assets';
import SEOHead from '../components/SEOHead';
import { getBlogSlug, sortBlogsLatestFirst } from '../utils/blogUtils';

const presetCategories = [
  { id: 'all', name: 'All News', icon: null },
  { id: 'Plant Care', name: 'Plant Care', icon: Sprout },
  { id: 'Gardening Tips', name: 'Gardening Tips', icon: Spade },
  { id: 'Events', name: 'Events', icon: Calendar },
  { id: 'New Arrivals', name: 'New Arrivals', icon: Leaf },
];

const Blog = () => {
  const [blogPosts, setBlogPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeType, setActiveType] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const navigate = useNavigate();

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get(`${backendUrl}/api/blog/list`);
        if (response.data.success) {
          setBlogPosts(sortBlogsLatestFirst(response.data.blogs || []));
        }
      } catch (error) {
        console.error('Error fetching blog data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, [backendUrl]);

  // Combine preset categories with any additional categories present in published posts
  const categories = useMemo(() => {
    const map = new Map(presetCategories.map((c) => [c.id.toLowerCase(), c]));
    blogPosts.forEach((p) => {
      const cat = p.category?.trim();
      if (cat && !map.has(cat.toLowerCase())) {
        map.set(cat.toLowerCase(), { id: cat, name: cat, icon: Leaf });
      }
    });
    return Array.from(map.values());
  }, [blogPosts]);

  const filteredPosts = blogPosts.filter((post) => {
    const matchesCat =
      activeCategory === 'all' ||
      post.category?.toLowerCase() === activeCategory.toLowerCase();
    const postType = post.postType === 'news' ? 'news' : 'blog';
    const matchesType = activeType === 'all' || postType === activeType;
    return matchesCat && matchesType;
  });

  const displayedPosts = showAll ? filteredPosts : filteredPosts.slice(0, 6);

  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    setShowAll(false);
  };

  const getPostPath = (post) => `/blog/${getBlogSlug(post)}`;

  return (
    <div className="bg-[#fcfdfa] text-[#1c2e24] font-sans min-h-screen py-6 px-4 relative overflow-hidden">
      {/* Dynamic SEO Head Integration */}
      <SEOHead
        title="Gardening Articles & Botanical News | Eco Green Garden"
        description="Read expert gardening tips, plant care guides, landscape architecture insights, and news from Eco Green Garden nursery experts."
        keywords="gardening blog, plant care guides, landscape tips, Eco Green Garden blog, terrace garden tips, organic soil treatment news"
        canonicalUrl="https://ecogreengarden.in/blogs"
      />

      {assets?.topleft && (
        <img
          src={assets.topleft}
          alt="Decorative leaf left"
          className="absolute top-0 left-0 w-24 md:w-44 h-auto pointer-events-none z-0 object-contain select-none md:opacity-100"
        />
      )}
      {assets?.topright && (
        <img
          src={assets.topright}
          alt="Decorative leaf right"
          className="absolute top-0 right-0 w-24 md:w-44 h-auto pointer-events-none z-0 object-contain select-none md:opacity-100"
        />
      )}

      {/* Header Section */}
      <div className="max-w-3xl mx-auto text-center mb-6 relative z-10 mt-16 md:mt-10 lg:mt-5">
        <div className="flex items-center justify-center gap-2 text-[#326e36] font-medium tracking-widest text-xs uppercase mb-2">
          <Sprout size={14} /> — OUR NEWS & JOURNAL — <Sprout size={14} />
        </div>

        <h1 className="text-2xl md:text-4xl font-serif font-bold text-[#14261c] mb-3 px-2 leading-tight">
          Latest <span className="text-[#326e36]">Horticultural News</span> &{' '}
          <span className="text-[#326e36]">Garden</span> Guides
        </h1>

        <div className="flex items-center justify-center gap-2 my-2">
          <div className="w-12 h-[1px] bg-[#326e36]/30"></div>
          <Leaf size={10} className="text-[#326e36]" />
          <div className="w-12 h-[1px] bg-[#326e36]/30"></div>
        </div>

        <p className="text-[#556b5c] max-w-lg mx-auto text-xs md:text-sm leading-relaxed px-4 font-light">
          Stay updated with authoritative plant care guides, landscape design methodologies, and seasonal nursery insights from Eco Green Garden specialists.
        </p>
      </div>

      {/* Blog / News Type Toggle */}
      <div className="flex justify-center mb-4 relative z-10">
        <div className="inline-flex bg-white p-1 rounded-full border border-[#e2e8f0] shadow-sm gap-1">
          {[
            { id: 'all', label: 'All', icon: null },
            { id: 'blog', label: 'Blogs', icon: BookOpen },
            { id: 'news', label: 'News', icon: Newspaper },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveType(item.id);
                  setShowAll(false);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ${
                  activeType === item.id
                    ? 'bg-[#2d6a36] text-white'
                    : 'text-[#4a5e51] hover:text-[#14261c]'
                }`}
              >
                {Icon && <Icon size={12} />}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Categories Filter Tabs */}
      <div className="flex overflow-x-auto md:flex-wrap md:justify-center gap-2.5 mb-8 max-w-5xl mx-auto relative z-10 no-scrollbar pb-3 px-2">
        {categories.map((cat) => {
          const IconComponent = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-4 py-1.5 rounded-lg border text-xs font-medium transition-all duration-300 flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                activeCategory === cat.id
                  ? 'bg-[#2d6a36] text-white border-[#2d6a36] shadow-sm'
                  : 'bg-white text-[#4a5e51] border-[#e2e8f0] hover:border-[#2d6a36]/50'
              }`}
            >
              {IconComponent && <IconComponent size={14} />}
              {cat.name}
            </button>
          );
        })}
      </div>

      <div className="max-w-5xl mx-auto mb-4 px-2 relative z-10">
        <button
          onClick={() => navigate('/')}
          className="group inline-flex items-center gap-2 cursor-pointer text-emerald-800 hover:text-black transition-colors duration-300 font-medium text-sm"
        >
          <ArrowLeft size={16} className="transition-transform duration-300 group-hover:-translate-x-1" />
          Back to Home
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 font-medium text-emerald-800">Loading green publications...</div>
      ) : displayedPosts.length === 0 ? (
        <div className="text-center py-12 text-[#556b5c]">No articles found matching this filter.</div>
      ) : (
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4 relative z-10">
          {displayedPosts.map((post) => (
            <article
              key={post._id || post.id}
              className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-[#f0f4f1] flex flex-col group hover:shadow-[0_10px_30px_rgb(0,0,0,0.06)] transition-all duration-300 min-h-[400px]"
            >
              <div
                className="relative h-48 sm:h-56 overflow-hidden cursor-pointer bg-[#f3f4f1]"
                onClick={() => navigate(getPostPath(post))}
              >
                {post.image ? (
                  <img
                    src={post.image}
                    alt={post.imageAlt || post.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#326e36]/30">
                    <Sprout size={36} />
                  </div>
                )}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="bg-[#2d6a36] text-white text-[9px] font-bold tracking-wider px-2 py-1 rounded uppercase">
                    {post.category || 'Gardening'}
                  </span>
                  {post.postType === 'news' && (
                    <span className="bg-sky-700 text-white text-[9px] font-bold tracking-wider px-2 py-1 rounded uppercase">
                      News
                    </span>
                  )}
                </div>
                {post.featured && (
                  <span className="absolute top-3 right-3 bg-amber-400 text-[#14261c] text-[9px] font-bold px-2 py-1 rounded inline-flex items-center gap-1 uppercase">
                    <Star size={10} className="fill-[#14261c]" /> Featured
                  </span>
                )}
              </div>

              <div className="p-5 md:p-6 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#758a7c] mb-2 font-medium">
                  <span className="flex items-center gap-1 text-black">
                    <Calendar size={12} className="text-[#326e36]/80" /> {post.date}
                  </span>
                  <span className="hidden sm:inline">•</span>
                  <span className="flex items-center gap-1 text-black">
                    <User size={12} className="text-[#326e36]/80" /> {post.author || 'Eco Green Team'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-black">
                    <Clock size={12} className="text-[#326e36]/80" /> {post.readTime || '4 min read'}
                  </span>
                </div>

                <h2
                  onClick={() => navigate(getPostPath(post))}
                  className="text-base font-bold font-serif text-[#14261c] leading-snug mb-2 hover:text-[#2d6a36] cursor-pointer transition-colors line-clamp-2"
                >
                  {post.title}
                </h2>

                <p className="text-[#627768] text-xs leading-relaxed mb-4 flex-1 line-clamp-3 font-light">
                  {post.summary || post.metaDescription || post.paragraph}
                </p>

                <div className="flex items-center justify-between mt-auto pt-1">
                  <button
                    onClick={() => navigate(getPostPath(post))}
                    className="text-[#2d6a36] font-bold text-xs tracking-wide flex items-center gap-1 group/btn clean-btn"
                  >
                    Read Article
                    <ArrowRight size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
                  </button>

                  <Leaf size={18} className="opacity-10 text-[#2d6a36] pointer-events-none transform translate-y-1" />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {!showAll && filteredPosts.length > 6 && (
        <div className="text-center mt-10 relative z-10">
          <button
            onClick={() => setShowAll(true)}
            className="bg-[#2d6a36] hover:bg-[#23532a] text-white font-semibold text-xs px-6 py-3 rounded-full inline-flex items-center gap-1.5 shadow-sm transition-all duration-300"
          >
            <Sprout size={14} /> View All Articles
          </button>
        </div>
      )}
    </div>
  );
};

export default Blog;
