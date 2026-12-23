import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  Calendar,
  User,
  Clock,
  Sprout,
  Leaf,
  Bookmark,
  ExternalLink,
  Tag,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { assets } from '../assets/assets';
import SEOHead from './SEOHead';
import { getBlogSlug, sortBlogsLatestFirst } from '../utils/blogUtils';

// Safe inline markdown renderer (bold, italic, links) without dangerouslySetInnerHTML
const renderInline = (text, keyPrefix = 'in') => {
  const parts = [];
  const regex = /(\[[^\]]+\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isInternal = href.startsWith('/');
        parts.push(
          isInternal ? (
            <Link
              key={`${keyPrefix}-${idx++}`}
              to={href}
              className="text-[#2d6a36] font-semibold underline hover:text-[#1c4b23]"
            >
              {label}
            </Link>
          ) : (
            <a
              key={`${keyPrefix}-${idx++}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2d6a36] font-semibold underline hover:text-[#1c4b23]"
            >
              {label}
            </a>
          )
        );
      }
    } else if (token.startsWith('**')) {
      parts.push(
        <strong key={`${keyPrefix}-${idx++}`} className="font-semibold text-[#061b0e]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*')) {
      parts.push(<em key={`${keyPrefix}-${idx++}`}>{token.slice(1, -1)}</em>);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
};

// Safe block markdown renderer (H2, H3, bullet lists, numbered lists, quotes, paragraphs)
const RichArticleContent = ({ content = '' }) => {
  const lines = String(content).split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="text-lg sm:text-xl font-['EB_Garamond'] font-semibold text-[#061b0e] pt-3"
        >
          {renderInline(trimmed.slice(4), `h3-${i}`)}
        </h3>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="text-xl sm:text-2xl font-['EB_Garamond'] font-semibold text-[#061b0e] pt-4 border-b border-[#c3c8c1]/25 pb-1"
        >
          {renderInline(trimmed.slice(3), `h2-${i}`)}
        </h2>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="border-l-4 border-[#4a6549] bg-[#f3f4f1]/60 px-4 py-3 italic text-[#434843] rounded-r-xl my-3"
        >
          {renderInline(trimmed.slice(2), `bq-${i}`)}
        </blockquote>
      );
      i += 1;
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc pl-6 space-y-1.5 text-[#191c1b]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ul-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal pl-6 space-y-1.5 text-[#191c1b]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ol-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="leading-[1.7] sm:leading-[1.8]">
        {renderInline(line, `p-${i}`)}
      </p>
    );
    i += 1;
  }

  return <div className="space-y-4">{blocks}</div>;
};

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    const fetchBlogAndRelated = async () => {
      try {
        setLoading(true);
        let currentPost = null;
        let allBlogs = null;

        // First try direct endpoint (supports ObjectId on all backends & slug on updated backend)
        try {
          const response = await axios.get(`${backendUrl}/api/blog/single/${id}`);
          if (response.data.success && response.data.blog) {
            currentPost = response.data.blog;
          }
        } catch {
          // Expected when an older backend receives a slug instead of an ObjectId
        }

        // Fetch list for related posts (and as fallback lookup when resolving slug against old backend)
        try {
          const listResponse = await axios.get(`${backendUrl}/api/blog/list`);
          if (listResponse.data.success && Array.isArray(listResponse.data.blogs)) {
            allBlogs = sortBlogsLatestFirst(listResponse.data.blogs);
          }
        } catch (err) {
          console.error('Could not fetch blog list context:', err);
        }

        if (!currentPost && allBlogs) {
          const lookup = String(id).trim().toLowerCase();
          currentPost =
            allBlogs.find(
              (item) =>
                getBlogSlug(item) === lookup ||
                String(item.slug || '').trim().toLowerCase() === lookup ||
                String(item._id || item.id || '').toLowerCase() === lookup
            ) || null;
        }

        if (currentPost) {
          setBlog(currentPost);

          // Redirect ObjectId URLs cleanly to the SEO-friendly slug URL
          const preferredSlug = getBlogSlug(currentPost);
          if (preferredSlug && id !== preferredSlug) {
            navigate(`/blog/${preferredSlug}`, { replace: true });
          }

          if (allBlogs) {
            const matchedItems = allBlogs
              .filter((item) => item._id !== currentPost._id && item.id !== currentPost.id)
              .filter(
                (item) =>
                  item.category?.toLowerCase() === currentPost.category?.toLowerCase()
              )
              .slice(0, 3);
            setRelatedBlogs(matchedItems);
          }
        } else {
          setBlog(null);
        }
      } catch (error) {
        console.error('Error rendering blog details:', error);
        setBlog(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBlogAndRelated();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [id, backendUrl, navigate]);

  if (loading) {
    return (
      <div className="bg-[#fcfdfa] min-h-screen flex flex-col gap-3 items-center justify-center font-sans text-[#4a6549] font-medium p-4">
        <span className="w-6 h-6 border-2 border-[#4a6549]/30 border-t-[#4a6549] rounded-full animate-spin"></span>
        <p className="text-xs tracking-wider text-[#434843]/70 uppercase font-bold">
          Synchronizing Narrative...
        </p>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="bg-[#fcfdfa] min-h-screen flex flex-col items-center justify-center font-sans gap-4 px-4 text-center">
        <SEOHead title="Article Not Found | Eco Green Garden" robots="noindex, nofollow" />
        <p className="text-[#434843] font-medium text-sm sm:text-base">
          Article data cannot be located or it might have been unlisted from the index.
        </p>
        <button
          onClick={() => navigate('/blogs')}
          className="text-xs font-bold uppercase tracking-wider text-[#4a6549] bg-[#f3f4f1] border border-[#c3c8c1]/30 px-4 py-2 rounded-xl hover:bg-[#c3c8c1]/20 transition-all flex items-center gap-2 shadow-sm"
        >
          <ArrowLeft size={14} /> Return to Directory
        </button>
      </div>
    );
  }

  const canonicalUrl =
    blog.canonicalUrl?.trim() || `https://ecogreengarden.in/blog/${getBlogSlug(blog)}`;
  const seoTitle = blog.seoTitle?.trim() || `${blog.title} | Eco Green Garden Blog`;
  const seoDescription =
    blog.metaDescription?.trim() ||
    blog.summary?.trim() ||
    (blog.paragraph ? blog.paragraph.substring(0, 155) : 'Gardening tips, plant care guides and landscape insights from Eco Green Garden.');

  const allKeywords = [
    ...(Array.isArray(blog.metaKeywords) ? blog.metaKeywords : []),
    ...(Array.isArray(blog.tags) ? blog.tags : []),
    blog.focusKeyword,
    blog.category || 'gardening',
    'Eco Green Garden',
  ]
    .filter(Boolean)
    .join(', ');

  const publishedIso = blog.publishedAt
    ? new Date(blog.publishedAt).toISOString()
    : blog.createdAt
    ? new Date(blog.createdAt).toISOString()
    : undefined;
  const modifiedIso = blog.lastModifiedAt
    ? new Date(blog.lastModifiedAt).toISOString()
    : blog.updatedAt
    ? new Date(blog.updatedAt).toISOString()
    : publishedIso;

  const ogImage = blog.ogImage || blog.image || 'https://ecogreengarden.in/webLogo1.png';
  const validFaqs = Array.isArray(blog.faqs)
    ? blog.faqs.filter((f) => f?.question?.trim() && f?.answer?.trim())
    : [];

  // Structured Data: Article / BlogPosting / NewsArticle / HowTo + BreadcrumbList + optional FAQPage
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': blog.schemaType || (blog.postType === 'news' ? 'NewsArticle' : 'BlogPosting'),
    headline: blog.seoTitle || blog.title,
    image: blog.image ? [blog.image] : [ogImage],
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    ...(publishedIso ? { datePublished: publishedIso } : {}),
    ...(modifiedIso ? { dateModified: modifiedIso } : {}),
    author: {
      '@type': 'Person',
      name: blog.author || 'Eco Green Garden Horticultural Specialist',
      ...(blog.authorRole ? { jobTitle: blog.authorRole } : {}),
    },
    publisher: {
      '@type': 'Organization',
      name: 'Eco Green Garden',
      logo: {
        '@type': 'ImageObject',
        url: 'https://ecogreengarden.in/webLogo1.png',
      },
    },
    articleSection: blog.category || 'General',
    keywords: allKeywords,
    ...(blog.wordCount ? { wordCount: blog.wordCount } : {}),
    description: seoDescription,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://ecogreengarden.in/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'News & Blogs',
        item: 'https://ecogreengarden.in/blogs',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: blog.title,
        item: canonicalUrl,
      },
    ],
  };

  const schemaList = [articleSchema, breadcrumbSchema];
  if (validFaqs.length > 0) {
    schemaList.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: validFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer.trim(),
        },
      })),
    });
  }

  return (
    <div className="bg-[#fcfdfa] text-[#061b0e] font-sans min-h-screen py-6 sm:py-10 px-4 relative overflow-hidden">
      {/* Dynamic SEO Meta & Schema Integration */}
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={allKeywords}
        canonicalUrl={canonicalUrl}
        robots={blog.robots || 'index, follow'}
        ogImage={ogImage}
        ogType="article"
        ogTitle={blog.ogTitle || seoTitle}
        ogDescription={blog.ogDescription || seoDescription}
        twitterCard={blog.twitterCard || 'summary_large_image'}
        twitterTitle={blog.twitterTitle || blog.ogTitle || seoTitle}
        twitterDescription={blog.twitterDescription || blog.ogDescription || seoDescription}
        articlePublishedTime={publishedIso || ''}
        articleModifiedTime={modifiedIso || ''}
        articleAuthor={blog.author || ''}
        articleSection={blog.category || ''}
        articleTags={Array.isArray(blog.tags) ? blog.tags : []}
        schemaData={schemaList}
      />

      {assets?.topleft && (
        <img
          src={assets.topleft}
          alt=""
          className="absolute top-0 left-0 w-24 sm:w-32 md:w-44 h-auto pointer-events-none z-0 object-contain opacity-30 select-none"
        />
      )}
      {assets?.topright && (
        <img
          src={assets.topright}
          alt=""
          className="absolute top-0 right-0 w-24 sm:w-32 md:w-44 h-auto pointer-events-none z-0 object-contain opacity-30 select-none"
        />
      )}

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-2 mb-5 sm:mb-6"
        >
          <button
            onClick={() => navigate('/blogs')}
            className="group inline-flex items-center gap-2 text-[#434843] hover:text-[#4a6549] transition-colors font-semibold text-xs uppercase tracking-wider"
          >
            <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
            Back to All Articles
          </button>
          <div className="text-[11px] text-[#434843]/70 hidden sm:flex items-center gap-1.5">
            <Link to="/" className="hover:text-[#4a6549]">Home</Link>
            <span>/</span>
            <Link to="/blogs" className="hover:text-[#4a6549]">Blogs</Link>
            <span>/</span>
            <span className="text-[#061b0e] truncate max-w-[180px]">{blog.category || 'Article'}</span>
          </div>
        </nav>

        <article>
          <div className="mb-3 sm:mb-4 flex flex-wrap items-center gap-2">
            <span className="bg-[#4a6549] text-white text-[9px] sm:text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-md uppercase inline-flex items-center gap-1.5 shadow-sm">
              <Sprout size={11} /> {blog.category || 'General'}
            </span>
            {blog.postType === 'news' && (
              <span className="bg-sky-700 text-white text-[9px] sm:text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-md uppercase shadow-sm">
                News Update
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-[44px] font-['EB_Garamond'] font-medium text-[#061b0e] leading-[1.2] sm:leading-[1.15] mb-4 sm:mb-5 tracking-tight">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] sm:text-xs text-[#434843] mb-6 sm:mb-8 pb-4 border-b border-[#c3c8c1]/30">
            <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
              <Calendar size={13} className="text-[#4a6549]/70" /> {blog.date}
            </span>
            <span className="text-[#c3c8c1] hidden xs:inline">•</span>
            <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
              <User size={13} className="text-[#4a6549]/70" /> {blog.author || 'Eco Green Team'}
            </span>
            <span className="text-[#c3c8c1] hidden sm:inline">•</span>
            <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
              <Clock size={13} className="text-[#4a6549]/70" /> {blog.readTime || '4 min read'}
            </span>
          </div>

          {blog.image && (
            <figure className="mb-6 sm:mb-8">
              <div className="w-full h-48 sm:h-80 md:h-[420px] rounded-xl sm:rounded-2xl overflow-hidden shadow-[0_12px_30px_-15px_rgba(74,101,73,0.15)] border border-[#c3c8c1]/20">
                <img
                  src={blog.image}
                  alt={blog.imageAlt || blog.title}
                  className="w-full h-full object-cover select-none"
                />
              </div>
              {blog.imageCaption && (
                <figcaption className="text-center text-xs text-[#434843]/80 italic mt-2">
                  {blog.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          {blog.summary && (
            <div className="border-l-4 border-[#4a6549] bg-[#f3f4f1]/60 px-4 sm:px-5 py-3 sm:py-4 text-[#434843] text-sm md:text-base italic rounded-r-xl mb-6 sm:mb-8 leading-relaxed shadow-sm">
              {blog.summary}
            </div>
          )}

          <div className="text-[#191c1b] text-sm sm:text-[15px] md:text-[17px] font-normal tracking-wide antialiased">
            <RichArticleContent content={blog.paragraph || 'No article contents provided.'} />
          </div>

          {/* Tags Row */}
          {Array.isArray(blog.tags) && blog.tags.length > 0 && (
            <div className="mt-8 pt-4 border-t border-[#c3c8c1]/25 flex flex-wrap items-center gap-2">
              <Tag size={14} className="text-[#4a6549]" />
              {blog.tags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-[#f3f4f1] text-[#434843] border border-[#c3c8c1]/30"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>

        {/* Frequently Asked Questions Section (matches FAQPage JSON-LD) */}
        {validFaqs.length > 0 && (
          <section className="my-8 space-y-3">
            <h2 className="text-xl sm:text-2xl font-['EB_Garamond'] font-semibold text-[#061b0e]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {validFaqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-xl border border-[#c3c8c1]/30 overflow-hidden shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-sm font-semibold text-[#061b0e] hover:bg-[#f3f4f1]/40 transition"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp size={16} className="text-[#4a6549] shrink-0" />
                      ) : (
                        <ChevronDown size={16} className="text-[#4a6549] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs sm:text-sm text-[#434843] leading-relaxed border-t border-[#c3c8c1]/15 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Author E-E-A-T Card */}
        {(blog.authorRole || blog.authorBio) && (
          <div className="my-8 p-5 bg-white rounded-2xl border border-[#c3c8c1]/30 shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-[#ccebc7]/60 text-[#1a4331] flex items-center justify-center font-bold text-sm shrink-0">
              {(blog.author || 'EG').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-semibold text-[#061b0e]">{blog.author}</div>
              {blog.authorRole && (
                <div className="text-xs font-medium text-[#4a6549]">{blog.authorRole}</div>
              )}
              {blog.authorBio && (
                <p className="text-xs text-[#434843] mt-1 leading-relaxed">{blog.authorBio}</p>
              )}
            </div>
          </div>
        )}

        {/* E-E-A-T Authoritative Citation Banner & Internal Service Link Banner */}
        <div className="my-8 p-6 bg-emerald-50/80 rounded-2xl border border-emerald-200 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-950">
            <Sprout size={14} className="text-emerald-700" /> Professional Horticultural Recommendation
          </div>
          <p className="text-xs sm:text-sm text-emerald-900/90 leading-relaxed">
            Looking for expert execution? Explore our certified{' '}
            <Link to="/services" className="font-bold underline hover:text-emerald-950">
              18 Horticultural & Landscape Architecture Services
            </Link>{' '}
            or read guidelines from the{' '}
            <a
              href="https://www.rhs.org.uk/advice"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline hover:text-emerald-950 inline-flex items-center gap-0.5"
            >
              Royal Horticultural Society (RHS) <ExternalLink size={12} />
            </a>
            .
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 mt-10 mb-8">
          <div className="h-[1px] bg-[#c3c8c1]/30 w-12 sm:w-16"></div>
          <Leaf size={14} className="text-[#4a6549] opacity-40" />
          <div className="h-[1px] bg-[#c3c8c1]/30 w-12 sm:w-16"></div>
        </div>

        {relatedBlogs.length > 0 && (
          <section className="mt-8 pt-4 border-t border-[#c3c8c1]/20">
            <div className="flex items-center gap-2 mb-4 sm:mb-6">
              <Bookmark className="w-4 h-4 text-[#4a6549]" />
              <h3 className="text-base sm:text-lg font-['EB_Garamond'] font-semibold tracking-wide text-[#061b0e]">
                Continue Reading in {blog.category}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              {relatedBlogs.map((related) => (
                <Link
                  key={related._id || related.id}
                  to={`/blog/${getBlogSlug(related)}`}
                  className="group bg-white rounded-xl overflow-hidden border border-[#c3c8c1]/20 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_30px_-10px_rgba(74,101,73,0.08)] hover:border-[#4a6549]/30 transition-all duration-300 flex flex-col"
                >
                  <div className="w-full h-32 sm:h-36 overflow-hidden bg-[#f3f4f1]">
                    <img
                      src={related.image}
                      alt={related.imageAlt || related.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3 sm:p-4 flex flex-col flex-grow">
                    <span className="text-[9px] font-bold text-[#4a6549] tracking-wider uppercase mb-1 block">
                      {related.readTime || '3 min read'}
                    </span>
                    <h4 className="text-xs sm:text-sm font-medium text-[#061b0e] line-clamp-2 group-hover:text-[#4a6549] transition-colors leading-snug">
                      {related.title}
                    </h4>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default BlogDetail;
