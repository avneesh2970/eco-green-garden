import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { backendUrl } from '../App';
import { toast } from 'react-toastify';
import BlogAdd from '../components/BlogAdd';
import BlogEdit from '../components/BlogEdit';
import {
  SITE_URL,
  analyzeSeo,
  formatDateTimeReadable,
  getDefaultScheduleInput,
  slugify,
  toDateTimeLocalValue,
} from '../utils/seoUtils';
import {
  Search,
  Trash2,
  Edit3,
  FileText,
  AlertCircle,
  Send,
  CalendarClock,
  FileEdit,
  Sparkles,
  ExternalLink,
  RotateCcw,
  Star,
  Newspaper,
  BookOpen,
  Plus,
  X,
  CheckCircle2,
} from 'lucide-react';

const STATUS_BADGE = {
  published: {
    label: 'Published',
    className: 'bg-[#ccebc7]/60 text-[#1d4420] border-[#4a6549]/25',
    dot: 'bg-[#2d6a36]',
  },
  scheduled: {
    label: 'Scheduled',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  draft: {
    label: 'Draft',
    className: 'bg-[#f3f4f1] text-[#434843] border-[#c3c8c1]/50',
    dot: 'bg-stone-400',
  },
};

const Blogs = ({ token }) => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [selectedBlog, setSelectedBlog] = useState(null);

  const [statusTab, setStatusTab] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [isDeleting, setIsDeleting] = useState(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
  const [scheduleModalBlog, setScheduleModalBlog] = useState(null);
  const [scheduleInput, setScheduleInput] = useState(getDefaultScheduleInput());
  const [legacyBackend, setLegacyBackend] = useState(false);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${backendUrl}/api/blog/admin/list`, {
        headers: { token },
      });
      if (response.data.success) {
        setBlogs(response.data.blogs || []);
        setLegacyBackend(false);
      } else {
        toast.error(response.data.message || 'Failed to load blogs.');
      }
    } catch (error) {
      console.error('Error fetching blogs:', error);
      if (error.response?.status === 404) {
        // Fallback when pointing at an older deployed backend without /admin/list
        try {
          const fallbackRes = await axios.get(`${backendUrl}/api/blog/list`);
          if (fallbackRes.data.success) {
            const list = fallbackRes.data.blogs || [];
            setBlogs([...list].reverse());
            setLegacyBackend(true);
            return;
          }
        } catch (fallbackErr) {
          console.error('Fallback /api/blog/list failed:', fallbackErr);
        }
        toast.error('Updated backend routes not deployed yet (404 on /api/blog/admin/list).');
      } else if (error.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
      } else {
        toast.error(error.response?.data?.message || error.message || 'Something went wrong fetching data.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchBlogs();
    }
  }, [token]);

  const enrichedBlogs = useMemo(
    () =>
      blogs.map((item) => ({
        ...item,
        effectiveStatus: item.status || 'published',
        effectiveType: item.postType === 'news' ? 'news' : 'blog',
        seo: analyzeSeo(item),
      })),
    [blogs]
  );

  const counts = useMemo(
    () =>
      enrichedBlogs.reduce(
        (acc, item) => {
          acc.all += 1;
          acc[item.effectiveStatus] = (acc[item.effectiveStatus] || 0) + 1;
          return acc;
        },
        { all: 0, published: 0, scheduled: 0, draft: 0 }
      ),
    [enrichedBlogs]
  );

  const avgSeoScore = useMemo(() => {
    if (!enrichedBlogs.length) return 0;
    const sum = enrichedBlogs.reduce((acc, item) => acc + item.seo.score, 0);
    return Math.round(sum / enrichedBlogs.length);
  }, [enrichedBlogs]);

  const uniqueCategories = useMemo(
    () => ['All Categories', ...new Set(enrichedBlogs.map((item) => item.category).filter(Boolean))],
    [enrichedBlogs]
  );

  const filteredBlogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = enrichedBlogs.filter((item) => {
      if (statusTab !== 'all' && item.effectiveStatus !== statusTab) return false;
      if (typeFilter !== 'all' && item.effectiveType !== typeFilter) return false;
      if (categoryFilter !== 'All Categories' && item.category !== categoryFilter) return false;
      if (q) {
        const hay = [
          item.title,
          item.slug,
          item.category,
          item.focusKeyword,
          item.author,
          ...(Array.isArray(item.tags) ? item.tags : []),
          item.summary,
          item.paragraph,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'seo-high') return b.seo.score - a.seo.score;
      if (sortBy === 'seo-low') return a.seo.score - b.seo.score;
      if (sortBy === 'oldest') {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
    });
  }, [enrichedBlogs, statusTab, typeFilter, categoryFilter, searchTerm, sortBy]);

  const handleAddBlog = () => {
    fetchBlogs();
    setView('list');
  };

  const handleUpdateBlog = () => {
    fetchBlogs();
    setView('list');
    setSelectedBlog(null);
  };

  const handleRemoveBlog = async (id) => {
    if (!window.confirm('Are you sure you want to permanently remove this post?')) return;

    try {
      setIsDeleting(id);
      const response = await axios.post(`${backendUrl}/api/blog/remove`, { id }, { headers: { token } });
      if (response.data.success) {
        toast.success(response.data.message || 'Post deleted successfully!');
        await fetchBlogs();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.message || 'Could not delete post.');
    } finally {
      setIsDeleting(null);
    }
  };

  const handleQuickStatusChange = async (id, nextStatus, scheduledAt = null) => {
    try {
      setStatusUpdatingId(id);
      const payload = { id, status: nextStatus };
      if (nextStatus === 'scheduled' && scheduledAt) {
        payload.scheduledAt = new Date(scheduledAt).toISOString();
      }
      const response = await axios.post(`${backendUrl}/api/blog/status`, payload, {
        headers: { token },
      });
      if (response.data.success) {
        toast.success(response.data.message || 'Status updated!');
        setScheduleModalBlog(null);
        await fetchBlogs();
      } else {
        toast.error(response.data.message || 'Could not update status.');
      }
    } catch (error) {
      console.error(error);
      if (error.response?.status === 404) {
        toast.error('Deploy the updated backend (or switch to localhost:4000) to use Draft, Schedule, and Publish status controls.');
      } else {
        toast.error(error.response?.data?.message || error.message || 'Failed to update status.');
      }
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const openScheduleModal = (item) => {
    setScheduleModalBlog(item);
    setScheduleInput(
      item.scheduledAt ? toDateTimeLocalValue(item.scheduledAt) : getDefaultScheduleInput()
    );
  };

  const triggerEditView = (blog) => {
    setSelectedBlog(blog);
    setView('edit');
  };

  return (
    <div className="flex-grow overflow-y-auto h-screen bg-[#f9faf7] text-[#191c1b] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <main className="px-4 md:px-6 lg:px-10 pb-20 pt-4 max-w-[1440px] mx-auto">
        <div className="flex flex-col gap-6 h-full">
          {view === 'list' && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-['EB_Garamond'] font-medium text-[#061b0e] tracking-tight">
                  News & Blog Studio
                </h1>
                <p className="text-xs md:text-sm text-[#434843] mt-1">
                  SEO-optimized editorial manager with Draft, Scheduled Publishing, Open Graph, and Schema.org control.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
                <a
                  href={`${backendUrl}/api/blog/sitemap`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-[#434843] hover:text-[#4a6549] border border-[#c3c8c1]/40 font-semibold text-xs rounded-xl hover:border-[#4a6549]/40 transition shadow-sm"
                  title="Open dynamic blog XML sitemap"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> XML Sitemap
                </a>
                <button
                  onClick={() => setView('add')}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#4a6549] text-white font-semibold text-xs rounded-xl hover:bg-[#3b503a] transition shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Create Post
                </button>
              </div>
            </div>
          )}

          {view === 'add' && (
            <div className="bg-white p-5 md:p-7 rounded-2xl border border-[#c3c8c1]/30 shadow-sm">
              <BlogAdd
                token={token}
                onBlogAdded={handleAddBlog}
                onCancel={() => setView('list')}
              />
            </div>
          )}

          {view === 'edit' && (
            <div className="bg-white p-5 md:p-7 rounded-2xl border border-[#c3c8c1]/30 shadow-sm">
              <BlogEdit
                token={token}
                currentBlog={selectedBlog}
                onUpdateBlog={handleUpdateBlog}
                onCancel={() => {
                  setView('list');
                  setSelectedBlog(null);
                }}
              />
            </div>
          )}

          {view === 'list' && legacyBackend && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-3 text-xs leading-relaxed">
              <strong className="font-bold">Backend update pending deployment:</strong>{' '}
              Your admin panel is connected to <code className="font-mono bg-amber-100 px-1 rounded">{backendUrl}</code>, which is still running the old backend (missing <code className="font-mono">/api/blog/admin/list</code> & <code className="font-mono">/api/blog/status</code>). Showing published posts via <code className="font-mono">/api/blog/list</code>. Deploy the updated <code className="font-mono">backend/</code> folder (or switch <code className="font-mono">VITE_BACKEND_URL</code> to <code className="font-mono">http://localhost:4000</code>) to save SEO fields, Drafts, and Scheduled posts.
            </div>
          )}

          {view === 'list' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
                <div className="bg-white p-4 md:p-5 rounded-xl border border-[#c3c8c1]/20 shadow-sm">
                  <p className="text-[11px] font-bold text-[#434843] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#4a6549]" /> Total Posts
                  </p>
                  <div className="text-2xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                    {counts.all}
                  </div>
                </div>

                <div className="bg-white p-4 md:p-5 rounded-xl border border-[#c3c8c1]/20 shadow-sm">
                  <p className="text-[11px] font-bold text-[#224d23] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2d6a36]" /> Published
                  </p>
                  <div className="text-2xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                    {counts.published}
                  </div>
                </div>

                <div className="bg-white p-4 md:p-5 rounded-xl border border-[#c3c8c1]/20 shadow-sm">
                  <p className="text-[11px] font-bold text-amber-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-amber-600" /> Scheduled
                  </p>
                  <div className="text-2xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                    {counts.scheduled}
                  </div>
                </div>

                <div className="bg-white p-4 md:p-5 rounded-xl border border-[#c3c8c1]/20 shadow-sm">
                  <p className="text-[11px] font-bold text-[#434843] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <FileEdit className="w-3.5 h-3.5 text-stone-500" /> Drafts
                  </p>
                  <div className="text-2xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                    {counts.draft}
                  </div>
                </div>

                <div className="col-span-2 lg:col-span-1 bg-white p-4 md:p-5 rounded-xl border border-[#c3c8c1]/20 shadow-sm">
                  <p className="text-[11px] font-bold text-[#434843] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#4a6549]" /> Avg SEO Score
                  </p>
                  <div className="flex items-end justify-between">
                    <span className="text-2xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                      {avgSeoScore}
                      <span className="text-xs font-sans text-[#434843]/70"> /100</span>
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        avgSeoScore >= 80
                          ? 'bg-[#ccebc7] text-[#1d4420]'
                          : avgSeoScore >= 50
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#ffdad6] text-[#93000a]'
                      }`}
                    >
                      {avgSeoScore >= 80 ? 'Strong' : avgSeoScore >= 50 ? 'Good' : 'Improve'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(74,101,73,0.08)] border border-[#c3c8c1]/20 overflow-hidden">
                <div className="px-4 md:px-6 pt-4 border-b border-[#c3c8c1]/20 flex overflow-x-auto gap-2 bg-[#f9faf7]">
                  {[
                    { id: 'all', label: 'All Posts', count: counts.all },
                    { id: 'published', label: 'Published', count: counts.published },
                    { id: 'scheduled', label: 'Scheduled', count: counts.scheduled },
                    { id: 'draft', label: 'Drafts', count: counts.draft },
                  ].map((tab) => {
                    const active = statusTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusTab(tab.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition ${
                          active
                            ? 'border-[#4a6549] text-[#061b0e]'
                            : 'border-transparent text-[#434843] hover:text-[#061b0e]'
                        }`}
                      >
                        {tab.label}
                        <span
                          className={`px-2 py-0.5 text-[10px] rounded-full font-bold ${
                            active
                              ? 'bg-[#4a6549] text-white'
                              : 'bg-[#e8ebe5] text-[#434843]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-4 md:p-5 border-b border-[#c3c8c1]/20 flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center bg-[#f3f4f1]/40">
                  <div className="relative flex-1 lg:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#434843] w-4 h-4" />
                    <input
                      className="w-full pl-10 pr-4 py-2 bg-white border border-[#c3c8c1]/35 rounded-xl focus:ring-2 focus:ring-[#4a6549]/20 outline-none text-sm text-[#191c1b] placeholder:text-[#434843]/55"
                      placeholder="Search title, slug, focus keyword, tag, author..."
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      className="bg-white border border-[#c3c8c1]/35 rounded-xl px-3 py-2 text-xs font-semibold text-[#434843] outline-none cursor-pointer"
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                    >
                      <option value="all">All Types</option>
                      <option value="blog">Blog Articles</option>
                      <option value="news">News Updates</option>
                    </select>

                    <select
                      className="bg-white border border-[#c3c8c1]/35 rounded-xl px-3 py-2 text-xs font-semibold text-[#434843] outline-none cursor-pointer"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                      {uniqueCategories.map((cat, idx) => (
                        <option key={idx} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    <select
                      className="bg-white border border-[#c3c8c1]/35 rounded-xl px-3 py-2 text-xs font-semibold text-[#434843] outline-none cursor-pointer"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="newest">Sort: Latest Updated</option>
                      <option value="oldest">Sort: Oldest Created</option>
                      <option value="seo-high">Sort: Highest SEO Score</option>
                      <option value="seo-low">Sort: Needs SEO Fix</option>
                    </select>
                  </div>
                </div>

                <div className="hidden xl:grid grid-cols-[2.6fr_1fr_1fr_100px_220px] items-center gap-4 py-3 px-6 border-b border-[#c3c8c1]/30 bg-[#f3f4f1]/70 text-[11px] font-bold text-[#434843] uppercase tracking-wider">
                  <span>Post & Permalink</span>
                  <span>Status & Date</span>
                  <span>Category</span>
                  <span className="text-center">SEO Score</span>
                  <span className="text-right">Actions</span>
                </div>

                <div className="divide-y divide-[#c3c8c1]/20">
                  {loading ? (
                    <div className="p-16 flex flex-col items-center justify-center gap-2 text-[#434843]">
                      <span className="w-6 h-6 border-2 border-[#4a6549]/30 border-t-[#4a6549] rounded-full animate-spin" />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        Loading publications...
                      </span>
                    </div>
                  ) : filteredBlogs.length > 0 ? (
                    filteredBlogs.map((item) => {
                      const id = item._id || item.id;
                      const badge = STATUS_BADGE[item.effectiveStatus] || STATUS_BADGE.draft;
                      const seoBadgeClass =
                        item.seo.level === 'good'
                          ? 'bg-[#ccebc7]/70 text-[#1d4420] border-[#4a6549]/25'
                          : item.seo.level === 'ok'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-[#ffdad6] text-[#93000a] border-[#ffb4ab]';
                      const postSlug = item.slug || slugify(item.title) || id;
                      const liveUrl = `${SITE_URL}/blog/${postSlug}`;

                      return (
                        <div
                          key={id}
                          className="grid grid-cols-1 xl:grid-cols-[2.6fr_1fr_1fr_100px_220px] items-center gap-4 p-4 md:p-5 hover:bg-[#f3f4f1]/30 transition-colors"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="w-16 h-14 rounded-lg overflow-hidden bg-[#f3f4f1] border border-[#c3c8c1]/25 shrink-0 flex items-center justify-center">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.imageAlt || item.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <FileText className="w-5 h-5 text-[#434843]/35" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                                <span
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                    item.effectiveType === 'news'
                                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                                      : 'bg-[#f3f4f1] text-[#434843] border border-[#c3c8c1]/30'
                                  }`}
                                >
                                  {item.effectiveType === 'news' ? (
                                    <Newspaper className="w-2.5 h-2.5" />
                                  ) : (
                                    <BookOpen className="w-2.5 h-2.5" />
                                  )}
                                  {item.effectiveType}
                                </span>
                                {item.featured && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200">
                                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" /> Featured
                                  </span>
                                )}
                                {item.robots?.includes('noindex') && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200">
                                    noindex
                                  </span>
                                )}
                              </div>
                              <p
                                onClick={() => triggerEditView(item)}
                                className="text-sm font-semibold text-[#191c1b] hover:text-[#4a6549] cursor-pointer line-clamp-1"
                              >
                                {item.title}
                              </p>
                              <p className="text-[11px] text-[#434843]/70 font-mono truncate mt-0.5">
                                /blog/{postSlug}
                              </p>
                            </div>
                          </div>

                          <div className="flex xl:flex-col items-center xl:items-start justify-between gap-1">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${badge.className}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                              {badge.label}
                            </span>
                            <span className="text-[10px] text-[#434843]/75">
                              {item.effectiveStatus === 'scheduled' && item.scheduledAt
                                ? `Go live: ${formatDateTimeReadable(item.scheduledAt)}`
                                : item.date || formatDateTimeReadable(item.publishedAt || item.createdAt)}
                            </span>
                          </div>

                          <div className="flex xl:flex-col items-center xl:items-start justify-between gap-1 min-w-0">
                            <span className="px-2.5 py-0.5 text-[11px] font-medium bg-[#f3f4f1] border border-[#c3c8c1]/30 rounded-full text-[#434843]">
                              {item.category || 'General'}
                            </span>
                            {item.focusKeyword && (
                              <span
                                className="text-[10px] text-[#4a6549] font-medium truncate max-w-full"
                                title={`Focus keyword: ${item.focusKeyword}`}
                              >
                                KW: {item.focusKeyword}
                              </span>
                            )}
                          </div>

                          <div className="flex xl:justify-center items-center justify-between">
                            <span className="text-[10px] uppercase font-bold text-[#434843]/60 xl:hidden">
                              SEO Score
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${seoBadgeClass}`}
                              title={item.seo.label}
                            >
                              {item.seo.score}
                            </span>
                          </div>

                          <div className="flex flex-wrap justify-end items-center gap-1.5 pt-2 xl:pt-0 border-t border-[#c3c8c1]/15 xl:border-0">
                            {item.effectiveStatus !== 'published' ? (
                              <button
                                type="button"
                                disabled={statusUpdatingId === id}
                                onClick={() => handleQuickStatusChange(id, 'published')}
                                className="p-2 rounded-lg text-[#224d23] bg-[#ccebc7]/40 hover:bg-[#ccebc7] border border-[#4a6549]/25 transition"
                                title="Publish Now"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <>
                                <a
                                  href={liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 rounded-lg text-[#434843] hover:text-[#4a6549] bg-[#f3f4f1] hover:bg-[#ccebc7]/40 border border-[#c3c8c1]/25 transition"
                                  title="View live post"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  type="button"
                                  disabled={statusUpdatingId === id}
                                  onClick={() => handleQuickStatusChange(id, 'draft')}
                                  className="p-2 rounded-lg text-[#434843] hover:text-amber-800 bg-[#f3f4f1] hover:bg-amber-50 border border-[#c3c8c1]/25 transition"
                                  title="Move to Draft"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              disabled={statusUpdatingId === id}
                              onClick={() => openScheduleModal(item)}
                              className="p-2 rounded-lg text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition"
                              title="Schedule publish time"
                            >
                              <CalendarClock className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => triggerEditView(item)}
                              className="p-2 rounded-lg text-[#434843] hover:text-[#4a6549] bg-[#f3f4f1] hover:bg-[#ccebc7]/40 border border-[#c3c8c1]/25 transition"
                              title="Edit post & SEO settings"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRemoveBlog(id)}
                              disabled={isDeleting === id}
                              className="p-2 rounded-lg text-[#434843] hover:text-[#93000a] bg-[#f3f4f1] hover:bg-[#ffdad6] border border-[#c3c8c1]/25 hover:border-[#ffb4ab] transition"
                              title="Delete permanently"
                            >
                              <Trash2
                                className={`w-3.5 h-3.5 ${
                                  isDeleting === id ? 'animate-pulse text-red-500' : ''
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-16 flex flex-col items-center justify-center text-[#434843] text-sm italic gap-2">
                      <AlertCircle className="w-5 h-5 text-[#434843]/40" />
                      <span>No blog or news posts match your current filters.</span>
                    </div>
                  )}
                </div>

                <div className="p-4 md:px-6 border-t border-[#c3c8c1]/20 flex flex-wrap justify-between items-center gap-2 bg-[#f3f4f1]/30 text-xs font-medium text-[#434843]">
                  <p>
                    Showing {filteredBlogs.length} of {enrichedBlogs.length} entries
                  </p>
                  <p className="text-[11px] text-[#434843]/70">
                    Scheduled posts go live automatically once their scheduled time arrives.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {scheduleModalBlog && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#c3c8c1]/30 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-['EB_Garamond'] font-medium text-[#061b0e] flex items-center gap-2">
                  <CalendarClock className="w-5 h-5 text-amber-600" /> Schedule Publication
                </h3>
                <p className="text-xs text-[#434843] mt-0.5 line-clamp-1">
                  {scheduleModalBlog.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScheduleModalBlog(null)}
                className="p-1 rounded-lg hover:bg-[#f3f4f1] text-[#434843]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#434843]">
                Select Future Date & Time
              </label>
              <input
                type="datetime-local"
                min={toDateTimeLocalValue(new Date(Date.now() + 60 * 1000))}
                value={scheduleInput}
                onChange={(e) => setScheduleInput(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#c3c8c1]/50 rounded-xl text-sm text-[#191c1b] outline-none focus:border-[#4a6549] focus:ring-4 focus:ring-[#4a6549]/10"
              />
              <p className="text-[11px] text-[#434843]/75">
                This post will remain hidden from visitors until the selected time, then publish automatically.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#c3c8c1]/20">
              <button
                type="button"
                onClick={() => setScheduleModalBlog(null)}
                className="px-4 py-2 text-xs font-semibold text-[#434843] bg-[#f3f4f1] rounded-xl hover:bg-[#e4e7e1] transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={statusUpdatingId === (scheduleModalBlog._id || scheduleModalBlog.id)}
                onClick={() => {
                  const parsed = new Date(scheduleInput);
                  if (Number.isNaN(parsed.getTime()) || parsed <= new Date()) {
                    return toast.error('Please pick a future date and time.');
                  }
                  handleQuickStatusChange(
                    scheduleModalBlog._id || scheduleModalBlog.id,
                    'scheduled',
                    scheduleInput
                  );
                }}
                className="px-4 py-2 text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl transition inline-flex items-center gap-1.5"
              >
                <CalendarClock className="w-3.5 h-3.5" /> Confirm Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blogs;
