import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';
import {
  CATEGORY_PRESETS,
  ROBOTS_OPTIONS,
  SCHEMA_TYPES,
  SITE_URL,
  analyzeSeo,
  countWords,
  estimateReadTime,
  formatDateTimeReadable,
  getDefaultScheduleInput,
  slugify,
  toDateTimeLocalValue,
} from '../utils/seoUtils';
import {
  Upload,
  X,
  FileText,
  User,
  Tag,
  Clock,
  AlignLeft,
  Globe,
  Share2,
  Search,
  CalendarClock,
  Send,
  Save,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Lock,
  Unlock,
  Plus,
  Trash2,
  Star,
  Sparkles,
  Newspaper,
  BookOpen,
  Heading2,
  Heading3,
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Link2,
  Code2,
  Monitor,
  Smartphone,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ArrowLeft,
  HelpCircle,
} from 'lucide-react';

const STATUS_STYLES = {
  published: {
    label: 'Published',
    bg: 'bg-[#ccebc7]/60 text-[#224d23] border-[#4a6549]/25',
    dot: 'bg-[#2d6a36]',
  },
  scheduled: {
    label: 'Scheduled',
    bg: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  draft: {
    label: 'Draft',
    bg: 'bg-[#f3f4f1] text-[#434843] border-[#c3c8c1]/50',
    dot: 'bg-stone-400',
  },
};

const ChipInput = ({ values, onChange, placeholder, helper }) => {
  const [draft, setDraft] = useState('');

  const addValue = (raw) => {
    const cleaned = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!cleaned.length) return;
    const merged = [...new Set([...values, ...cleaned])];
    onChange(merged);
    setDraft('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addValue(draft);
    } else if (e.key === 'Backspace' && !draft && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  };

  const removeItem = (idx) => {
    onChange(values.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <div className="min-h-[42px] px-3 py-1.5 bg-white border border-[#c3c8c1]/40 rounded-xl focus-within:border-[#4a6549] focus-within:ring-4 focus-within:ring-[#4a6549]/10 transition-all shadow-sm flex flex-wrap gap-1.5 items-center">
        {values.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ccebc7]/50 text-[#1d4420] border border-[#4a6549]/20"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="hover:text-[#93000a] transition-colors"
              aria-label={`Remove ${tag}`}
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => addValue(draft)}
          placeholder={values.length === 0 ? placeholder : 'Add more...'}
          className="flex-1 min-w-[120px] py-1 px-1 text-sm text-[#191c1b] bg-transparent border-0 outline-none focus:ring-0 placeholder:text-[#434843]/40"
        />
      </div>
      {helper && <p className="text-[11px] text-[#434843]/70 mt-1">{helper}</p>}
    </div>
  );
};

const LengthMeter = ({ valueLength, idealMin, idealMax, max }) => {
  const pct = Math.min(100, Math.round((valueLength / max) * 100));
  const color =
    valueLength >= idealMin && valueLength <= idealMax
      ? 'bg-[#2d6a36]'
      : valueLength > idealMax
      ? 'bg-[#93000a]'
      : valueLength > 0
      ? 'bg-amber-500'
      : 'bg-[#c3c8c1]/50';
  const textColor =
    valueLength >= idealMin && valueLength <= idealMax
      ? 'text-[#2d6a36]'
      : valueLength > idealMax
      ? 'text-[#93000a]'
      : 'text-[#434843]/80';

  return (
    <div className="mt-1.5 space-y-1">
      <div className="h-1.5 w-full bg-[#f3f4f1] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px]">
        <span className="text-[#434843]/60">
          Ideal: {idealMin}–{idealMax} characters
        </span>
        <span className={`font-semibold ${textColor}`}>
          {valueLength} / {max}
        </span>
      </div>
    </div>
  );
};

const BlogEditorForm = ({
  mode = 'add',
  initialBlog = null,
  token,
  onSaved,
  onCancel,
}) => {
  const textareaRef = useRef(null);

  // Active editor tab
  const [activeTab, setActiveTab] = useState('content');
  const [serpDevice, setSerpDevice] = useState('desktop');
  const [showSchemaPreview, setShowSchemaPreview] = useState(false);
  const [showSeoChecks, setShowSeoChecks] = useState(true);
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [slugLocked, setSlugLocked] = useState(mode === 'edit');
  const [submittingAction, setSubmittingAction] = useState(null);

  // Core Content State
  const [postType, setPostType] = useState('blog');
  const [featured, setFeatured] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState([]);
  const [author, setAuthor] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [authorBio, setAuthorBio] = useState('');
  const [readTime, setReadTime] = useState('');
  const [summary, setSummary] = useState('');
  const [paragraph, setParagraph] = useState('');

  // Image State
  const [coverFile, setCoverFile] = useState(null);
  const [existingCoverUrl, setExistingCoverUrl] = useState('');
  const [removeCover, setRemoveCover] = useState(false);
  const [imageAlt, setImageAlt] = useState('');
  const [imageCaption, setImageCaption] = useState('');

  // FAQ Schema Builder
  const [faqs, setFaqs] = useState([]);

  // SEO Metadata State
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [metaKeywords, setMetaKeywords] = useState([]);
  const [canonicalUrl, setCanonicalUrl] = useState('');
  const [robots, setRobots] = useState('index, follow');
  const [schemaType, setSchemaType] = useState('BlogPosting');

  // Social / Open Graph / Twitter State
  const [ogTitle, setOgTitle] = useState('');
  const [ogDescription, setOgDescription] = useState('');
  const [ogFile, setOgFile] = useState(null);
  const [existingOgUrl, setExistingOgUrl] = useState('');
  const [removeOg, setRemoveOg] = useState(false);
  const [twitterCard, setTwitterCard] = useState('summary_large_image');
  const [twitterTitle, setTwitterTitle] = useState('');
  const [twitterDescription, setTwitterDescription] = useState('');

  // Publishing State
  const [status, setStatus] = useState('draft');
  const [scheduledAtInput, setScheduledAtInput] = useState(getDefaultScheduleInput());

  // Memoized preview URLs (cleaned up properly)
  const coverPreviewUrl = useMemo(() => {
    if (coverFile) return URL.createObjectURL(coverFile);
    if (!removeCover && existingCoverUrl) return existingCoverUrl;
    return '';
  }, [coverFile, existingCoverUrl, removeCover]);

  const customOgPreviewUrl = useMemo(() => {
    if (ogFile) return URL.createObjectURL(ogFile);
    if (!removeOg && existingOgUrl) return existingOgUrl;
    return '';
  }, [ogFile, existingOgUrl, removeOg]);

  const ogPreviewUrl = customOgPreviewUrl || coverPreviewUrl;

  useEffect(() => {
    return () => {
      if (coverFile && coverPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreviewUrl);
      }
    };
  }, [coverFile, coverPreviewUrl]);

  useEffect(() => {
    return () => {
      if (ogFile && customOgPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(customOgPreviewUrl);
      }
    };
  }, [ogFile, customOgPreviewUrl]);

  // Hydrate initial values when editing
  useEffect(() => {
    if (initialBlog && mode === 'edit') {
      const blogType = initialBlog.postType === 'news' ? 'news' : 'blog';
      setPostType(blogType);
      setFeatured(Boolean(initialBlog.featured));
      setTitle(initialBlog.title || '');
      setSlug(initialBlog.slug || slugify(initialBlog.title || ''));
      setSlugLocked(true);
      setCategory(initialBlog.category || '');
      setTags(Array.isArray(initialBlog.tags) ? initialBlog.tags : []);
      setAuthor(initialBlog.author || '');
      setAuthorRole(initialBlog.authorRole || '');
      setAuthorBio(initialBlog.authorBio || '');
      setReadTime(initialBlog.readTime || '');
      setSummary(initialBlog.summary || '');
      setParagraph(initialBlog.paragraph || initialBlog.content || '');
      setExistingCoverUrl(initialBlog.image || '');
      setCoverFile(null);
      setRemoveCover(false);
      setImageAlt(initialBlog.imageAlt || '');
      setImageCaption(initialBlog.imageCaption || '');
      setFaqs(Array.isArray(initialBlog.faqs) ? initialBlog.faqs : []);
      setSeoTitle(initialBlog.seoTitle || '');
      setMetaDescription(initialBlog.metaDescription || '');
      setFocusKeyword(initialBlog.focusKeyword || '');
      setMetaKeywords(Array.isArray(initialBlog.metaKeywords) ? initialBlog.metaKeywords : []);
      setCanonicalUrl(initialBlog.canonicalUrl || '');
      setRobots(initialBlog.robots || 'index, follow');
      setSchemaType(initialBlog.schemaType || (blogType === 'news' ? 'NewsArticle' : 'BlogPosting'));
      setOgTitle(initialBlog.ogTitle || '');
      setOgDescription(initialBlog.ogDescription || '');
      setExistingOgUrl(initialBlog.ogImage || '');
      setOgFile(null);
      setRemoveOg(false);
      setTwitterCard(initialBlog.twitterCard || 'summary_large_image');
      setTwitterTitle(initialBlog.twitterTitle || '');
      setTwitterDescription(initialBlog.twitterDescription || '');
      const currentStatus = initialBlog.status || 'published';
      setStatus(currentStatus);
      setScheduledAtInput(
        initialBlog.scheduledAt
          ? toDateTimeLocalValue(initialBlog.scheduledAt)
          : getDefaultScheduleInput()
      );
      setShowSchedulePicker(currentStatus === 'scheduled');
    }
  }, [initialBlog, mode]);

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!slugLocked) {
      setSlug(slugify(val));
    }
  };

  const handlePostTypeChange = (nextType) => {
    setPostType(nextType);
    if (nextType === 'news' && schemaType === 'BlogPosting') {
      setSchemaType('NewsArticle');
    } else if (nextType === 'blog' && schemaType === 'NewsArticle') {
      setSchemaType('BlogPosting');
    }
  };

  const wordCount = useMemo(() => countWords(paragraph), [paragraph]);
  const autoReadTime = useMemo(() => estimateReadTime(wordCount), [wordCount]);
  const effectiveSlug = slug || slugify(title) || 'your-post-slug';
  const effectiveCanonical = canonicalUrl.trim() || `${SITE_URL}/blog/${effectiveSlug}`;
  const effectiveSeoTitle = seoTitle.trim() || (title ? `${title} | Eco Green Garden` : 'Your Article Title | Eco Green Garden');
  const effectiveMetaDesc = metaDescription.trim() || summary.trim() || paragraph.slice(0, 155).trim() || 'Write a compelling meta description so searchers click your article on Google.';
  const effectiveOgTitle = ogTitle.trim() || seoTitle.trim() || title || 'Your Article Headline';
  const effectiveOgDesc = ogDescription.trim() || metaDescription.trim() || summary.trim() || 'Read expert horticultural advice and gardening news from Eco Green Garden.';

  const seoReport = useMemo(
    () =>
      analyzeSeo({
        title,
        seoTitle,
        slug: effectiveSlug,
        metaDescription,
        summary,
        paragraph,
        focusKeyword,
        imageAlt,
        image: coverPreviewUrl,
        category,
        tags,
        author,
      }),
    [
      title,
      seoTitle,
      effectiveSlug,
      metaDescription,
      summary,
      paragraph,
      focusKeyword,
      imageAlt,
      coverPreviewUrl,
      category,
      tags,
      author,
    ]
  );

  const schemaPreviewObject = useMemo(() => {
    const base = {
      '@context': 'https://schema.org',
      '@type': schemaType,
      headline: seoTitle.trim() || title || 'Article Headline',
      description: metaDescription.trim() || summary.trim() || '',
      image: coverPreviewUrl ? [coverPreviewUrl] : [],
      url: effectiveCanonical,
      datePublished:
        initialBlog?.publishedAt ||
        (status === 'scheduled' && scheduledAtInput ? new Date(scheduledAtInput).toISOString() : new Date().toISOString()),
      dateModified: new Date().toISOString(),
      author: {
        '@type': 'Person',
        name: author || 'Eco Green Garden Team',
        ...(authorRole ? { jobTitle: authorRole } : {}),
      },
      publisher: {
        '@type': 'Organization',
        name: 'Eco Green Garden',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/webLogo1.png` },
      },
      articleSection: category || 'General',
      keywords: [...new Set([...metaKeywords, ...tags])].join(', '),
      wordCount,
    };
    const validFaqs = faqs.filter((f) => f.question.trim() && f.answer.trim());
    if (!validFaqs.length) return base;
    return [
      base,
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: validFaqs.map((f) => ({
          '@type': 'Question',
          name: f.question.trim(),
          acceptedAnswer: { '@type': 'Answer', text: f.answer.trim() },
        })),
      },
    ];
  }, [
    schemaType,
    seoTitle,
    title,
    metaDescription,
    summary,
    coverPreviewUrl,
    effectiveCanonical,
    initialBlog,
    status,
    scheduledAtInput,
    author,
    authorRole,
    category,
    metaKeywords,
    tags,
    wordCount,
    faqs,
  ]);

  const insertFormatting = (prefix, suffix = '', placeholder = 'text') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = paragraph.slice(start, end) || placeholder;
    const replacement = `${prefix}${selected}${suffix}`;
    const updated = paragraph.slice(0, start) + replacement + paragraph.slice(end);
    setParagraph(updated);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const addFaq = () => setFaqs((prev) => [...prev, { question: '', answer: '' }]);
  const updateFaq = (index, field, value) =>
    setFaqs((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  const removeFaq = (index) => setFaqs((prev) => prev.filter((_, i) => i !== index));

  const submitWithStatus = async (targetStatus) => {
    if (!token) {
      return toast.error('Not authorized! Please log in again.');
    }

    if (!title.trim()) {
      setActiveTab('content');
      return toast.error('Please enter a post title first.');
    }

    if (targetStatus === 'published' || targetStatus === 'scheduled') {
      if (!author.trim()) {
        setActiveTab('content');
        return toast.error('Author name is required before publishing or scheduling.');
      }
      if (!paragraph.trim()) {
        setActiveTab('content');
        return toast.error('Article content is required before publishing or scheduling.');
      }
    }

    let scheduleIso = '';
    if (targetStatus === 'scheduled') {
      if (!scheduledAtInput) {
        setShowSchedulePicker(true);
        return toast.error('Select a future date and time to schedule this post.');
      }
      const parsed = new Date(scheduledAtInput);
      if (Number.isNaN(parsed.getTime()) || parsed <= new Date()) {
        setShowSchedulePicker(true);
        return toast.error('Scheduled date & time must be in the future.');
      }
      scheduleIso = parsed.toISOString();
    }

    setSubmittingAction(targetStatus);

    try {
      const formData = new FormData();
      if (mode === 'edit' && (initialBlog?._id || initialBlog?.id)) {
        formData.append('id', initialBlog._id || initialBlog.id);
      }

      const displayDateSource =
        targetStatus === 'scheduled' && scheduleIso
          ? new Date(scheduleIso)
          : mode === 'edit' && initialBlog?.date
          ? null
          : new Date();
      const formattedDate = displayDateSource
        ? displayDateSource.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : initialBlog.date;

      formData.append('postType', postType);
      formData.append('featured', String(featured));
      formData.append('title', title.trim());
      formData.append('slug', slugify(slug || title));
      formData.append('category', category.trim() || 'General');
      formData.append('tags', JSON.stringify(tags));
      formData.append('author', author.trim() || 'Eco Green Garden Team');
      formData.append('authorRole', authorRole.trim());
      formData.append('authorBio', authorBio.trim());
      formData.append('readTime', readTime.trim() || autoReadTime);
      formData.append('date', formattedDate);
      formData.append(
        'summary',
        summary.trim() ||
          metaDescription.trim() ||
          paragraph.trim().slice(0, 155) ||
          title.trim().slice(0, 60)
      );
      formData.append('paragraph', paragraph);
      formData.append('imageAlt', imageAlt.trim());
      formData.append('imageCaption', imageCaption.trim());
      formData.append(
        'faqs',
        JSON.stringify(faqs.filter((f) => f.question.trim() && f.answer.trim()))
      );

      formData.append('seoTitle', seoTitle.trim());
      formData.append('metaDescription', metaDescription.trim());
      formData.append('focusKeyword', focusKeyword.trim());
      formData.append('metaKeywords', JSON.stringify(metaKeywords));
      formData.append('canonicalUrl', canonicalUrl.trim());
      formData.append('robots', robots);
      formData.append('schemaType', schemaType);

      formData.append('ogTitle', ogTitle.trim());
      formData.append('ogDescription', ogDescription.trim());
      formData.append('twitterCard', twitterCard);
      formData.append('twitterTitle', twitterTitle.trim());
      formData.append('twitterDescription', twitterDescription.trim());

      formData.append('status', targetStatus);
      if (targetStatus === 'scheduled') {
        formData.append('scheduledAt', scheduleIso);
      } else if (targetStatus === 'draft' && !showSchedulePicker) {
        formData.append('clearSchedule', 'true');
      }

      if (coverFile) {
        formData.append('image', coverFile);
      } else if (removeCover) {
        formData.append('removeImage', 'true');
      }

      if (ogFile) {
        formData.append('ogImageFile', ogFile);
      } else if (removeOg) {
        formData.append('removeOgImage', 'true');
      }

      const endpoint =
        mode === 'edit' ? `${backendUrl}/api/blog/editblog` : `${backendUrl}/api/blog/addblog`;

      const response = await axios.post(endpoint, formData, { headers: { token } });

      if (response.data.success) {
        toast.success(response.data.message || 'Saved successfully!');
        setStatus(targetStatus);
        if (onSaved) onSaved(response.data.blog);
      } else {
        toast.error(response.data.message || 'Failed to save entry.');
      }
    } catch (error) {
      console.error('Save blog failed:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to connect to server.');
    } finally {
      setSubmittingAction(null);
    }
  };

  const currentStatusBadge = STATUS_STYLES[status] || STATUS_STYLES.draft;
  const scoreColor =
    seoReport.level === 'good'
      ? 'text-[#224d23] bg-[#ccebc7]/60 border-[#4a6549]/30'
      : seoReport.level === 'ok'
      ? 'text-amber-800 bg-amber-50 border-amber-200'
      : 'text-[#93000a] bg-[#ffdad6] border-[#ffb4ab]';
  const scoreBarColor =
    seoReport.level === 'good'
      ? 'bg-[#2d6a36]'
      : seoReport.level === 'ok'
      ? 'bg-amber-500'
      : 'bg-[#93000a]';

  const inputClass =
    'w-full px-3.5 py-2.5 bg-white border border-[#c3c8c1]/40 rounded-xl outline-none text-sm text-[#191c1b] placeholder:text-[#434843]/40 transition-all hover:border-[#4a6549]/60 focus:border-[#4a6549] focus:ring-4 focus:ring-[#4a6549]/10 shadow-sm';

  const labelClass =
    'block text-[11px] font-bold text-[#434843] uppercase tracking-wider mb-1.5 flex items-center gap-1.5';

  const tabs = [
    { id: 'content', label: 'Content & Media', icon: FileText },
    { id: 'seo', label: 'SEO & Search', icon: Globe },
    { id: 'social', label: 'Social / OG', icon: Share2 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#c3c8c1]/25">
        <div className="flex items-start gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="mt-1 p-2 rounded-xl bg-[#f3f4f1] border border-[#c3c8c1]/30 text-[#434843] hover:text-[#061b0e] hover:bg-[#e7eae4] transition"
              title="Back to list"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl md:text-2xl font-['EB_Garamond'] font-medium text-[#061b0e]">
                {mode === 'edit' ? 'Edit Blog / News Post' : 'Create SEO-Optimized Post'}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full border ${currentStatusBadge.bg}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${currentStatusBadge.dot}`} />
                {currentStatusBadge.label}
              </span>
            </div>
            <p className="text-xs text-[#434843] mt-0.5">
              Complete editorial, search metadata, Open Graph, schema markup, and publishing workflow.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <div className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${scoreColor}`}>
            <Sparkles className="w-3.5 h-3.5" />
            SEO Score: {seoReport.score}/100
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="space-y-5 min-w-0">
          <div className="flex flex-wrap gap-2 bg-[#f3f4f1] p-1.5 rounded-xl border border-[#c3c8c1]/25">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-[#061b0e] shadow-sm border border-[#c3c8c1]/30'
                      : 'text-[#434843] hover:text-[#061b0e] hover:bg-white/50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#4a6549]' : ''}`} />
                  {t.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'content' && (
            <div className="space-y-5">
              <div className="bg-[#f9faf7] p-4 rounded-xl border border-[#c3c8c1]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#434843] mb-1.5">
                    Publication Type
                  </span>
                  <div className="inline-flex bg-white p-1 rounded-xl border border-[#c3c8c1]/30 gap-1">
                    <button
                      type="button"
                      onClick={() => handlePostTypeChange('blog')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        postType === 'blog'
                          ? 'bg-[#4a6549] text-white shadow-sm'
                          : 'text-[#434843] hover:bg-[#f3f4f1]'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Blog Article
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePostTypeChange('news')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        postType === 'news'
                          ? 'bg-[#4a6549] text-white shadow-sm'
                          : 'text-[#434843] hover:bg-[#f3f4f1]'
                      }`}
                    >
                      <Newspaper className="w-3.5 h-3.5" /> News Update
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer select-none bg-white px-3.5 py-2.5 rounded-xl border border-[#c3c8c1]/30 hover:border-[#4a6549]/40 transition">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#4a6549] rounded"
                  />
                  <Star
                    className={`w-4 h-4 ${
                      featured ? 'text-amber-500 fill-amber-400' : 'text-[#434843]/50'
                    }`}
                  />
                  <div>
                    <span className="block text-xs font-semibold text-[#191c1b]">Featured Post</span>
                    <span className="block text-[10px] text-[#434843]/70">Pin to top of listings</span>
                  </div>
                </label>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>
                    <FileText className="w-3.5 h-3.5 text-[#4a6549]" /> Headline / H1 Title{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="e.g., Complete Monsoon Plant Care Guide for Indian Gardens"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold text-[#434843] uppercase tracking-wider flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-[#4a6549]" /> URL Slug (Permalink)
                    </label>
                    <button
                      type="button"
                      onClick={() => setSlugLocked((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4a6549] hover:underline"
                    >
                      {slugLocked ? (
                        <>
                          <Lock className="w-3 h-3" /> Locked (click to unlock)
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3 h-3" /> Auto-syncing with title
                        </>
                      )}
                    </button>
                  </div>
                  <div className="flex items-center bg-white border border-[#c3c8c1]/40 rounded-xl overflow-hidden focus-within:border-[#4a6549] focus-within:ring-4 focus-within:ring-[#4a6549]/10 shadow-sm">
                    <span className="px-3 py-2.5 bg-[#f3f4f1] border-r border-[#c3c8c1]/30 text-xs text-[#434843]/80 font-mono whitespace-nowrap hidden sm:inline">
                      {SITE_URL}/blog/
                    </span>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => {
                        setSlugLocked(true);
                        setSlug(slugify(e.target.value));
                      }}
                      placeholder="monsoon-plant-care-guide"
                      className="flex-1 px-3 py-2.5 text-sm font-mono text-[#191c1b] bg-transparent border-0 outline-none focus:ring-0"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    <Tag className="w-3.5 h-3.5 text-[#4a6549]" /> Category
                  </label>
                  <input
                    type="text"
                    list="eco-blog-categories"
                    className={inputClass}
                    placeholder="Select or type category..."
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                  <datalist id="eco-blog-categories">
                    {CATEGORY_PRESETS.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className={labelClass}>
                    <Clock className="w-3.5 h-3.5 text-[#4a6549]" /> Estimated Read Time
                  </label>
                  <input
                    type="text"
                    className={inputClass}
                    placeholder={`Auto: ${autoReadTime}`}
                    value={readTime}
                    onChange={(e) => setReadTime(e.target.value)}
                  />
                  <p className="text-[11px] text-[#434843]/70 mt-1">
                    Leave blank to auto-calculate ({autoReadTime} from {wordCount} words).
                  </p>
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  <Tag className="w-3.5 h-3.5 text-[#4a6549]" /> Topics / Tags
                </label>
                <ChipInput
                  values={tags}
                  onChange={setTags}
                  placeholder="Type tag & press Enter (e.g., indoor plants, monsoon care)"
                  helper="Helps internal discovery, articleSchema keywords, and reader navigation."
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold text-[#434843] uppercase tracking-wider flex items-center gap-1.5">
                    <AlignLeft className="w-3.5 h-3.5 text-[#4a6549]" /> Short Summary / Excerpt
                  </label>
                  <span className="text-[10px] text-[#434843]/70">{summary.length} chars</span>
                </div>
                <textarea
                  rows={2}
                  className={`${inputClass} resize-y`}
                  placeholder="A crisp 1–2 sentence lead-in shown on blog listing cards and article callout box..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-[11px] font-bold text-[#434843] uppercase tracking-wider">
                    Full Article Content <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-semibold text-[#4a6549]">
                    {wordCount} words · {autoReadTime}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1.5 bg-[#f3f4f1] border border-b-0 border-[#c3c8c1]/40 rounded-t-xl">
                  {[
                    { icon: Heading2, label: 'H2', action: () => insertFormatting('\n## ', '\n', 'Subheading') },
                    { icon: Heading3, label: 'H3', action: () => insertFormatting('\n### ', '\n', 'Section heading') },
                    { icon: Bold, label: 'Bold', action: () => insertFormatting('**', '**', 'bold text') },
                    { icon: Italic, label: 'Italic', action: () => insertFormatting('*', '*', 'italic text') },
                    { icon: List, label: 'Bullet List', action: () => insertFormatting('\n- ', '', 'List item') },
                    { icon: ListOrdered, label: 'Numbered', action: () => insertFormatting('\n1. ', '', 'Step one') },
                    { icon: Quote, label: 'Quote', action: () => insertFormatting('\n> ', '\n', 'Key takeaway quote') },
                    { icon: Link2, label: 'Link', action: () => insertFormatting('[', '](https://ecogreengarden.in/services)', 'link text') },
                  ].map((tool) => {
                    const ToolIcon = tool.icon;
                    return (
                      <button
                        key={tool.label}
                        type="button"
                        onClick={tool.action}
                        title={tool.label}
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-medium text-[#434843] hover:bg-white hover:text-[#061b0e] transition"
                      >
                        <ToolIcon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{tool.label}</span>
                      </button>
                    );
                  })}
                </div>
                <textarea
                  ref={textareaRef}
                  rows={12}
                  className="w-full px-4 py-3 bg-white border border-[#c3c8c1]/40 rounded-b-xl outline-none text-sm text-[#191c1b] leading-relaxed placeholder:text-[#434843]/40 resize-y focus:border-[#4a6549] focus:ring-4 focus:ring-[#4a6549]/10 shadow-sm font-sans"
                  placeholder="Write your full article here. Use toolbar buttons for SEO headings (H2/H3), bold keywords, bullet lists, quotes, and internal links..."
                  value={paragraph}
                  onChange={(e) => setParagraph(e.target.value)}
                />
                <p className="text-[11px] text-[#434843]/70 mt-1">
                  Supports Markdown headings (`##`, `###`), bold (`**text**`), italic (`*text*`), lists, quotes, and links—rendered cleanly on the live blog page.
                </p>
              </div>

              <div className="bg-[#f9faf7] p-4 rounded-xl border border-[#c3c8c1]/25 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#434843]">
                    Featured Cover Image & Image SEO
                  </span>
                  <span className="text-[10px] text-[#434843]/70">Recommended: 1200×630 px (WebP/JPG)</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="shrink-0 space-y-2">
                    <label className="group flex flex-col items-center justify-center w-full sm:w-44 h-28 bg-white border-2 border-dashed border-[#c3c8c1]/70 hover:border-[#4a6549] rounded-xl cursor-pointer transition overflow-hidden relative">
                      {coverPreviewUrl ? (
                        <img
                          src={coverPreviewUrl}
                          alt={imageAlt || 'Cover preview'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center p-2">
                          <Upload className="w-5 h-5 text-[#434843]/60 group-hover:text-[#4a6549]" />
                          <span className="text-[11px] font-semibold text-[#434843]/70 mt-1">
                            Upload Cover
                          </span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setCoverFile(e.target.files[0]);
                            setRemoveCover(false);
                          }
                        }}
                      />
                    </label>
                    {coverPreviewUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCoverFile(null);
                          setRemoveCover(true);
                        }}
                        className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#93000a] bg-[#ffdad6] border border-[#ffb4ab] rounded-lg hover:bg-[#ffb4ab]/50 transition"
                      >
                        <X className="w-3 h-3" /> Remove Image
                      </button>
                    )}
                  </div>

                  <div className="flex-1 space-y-3">
                    <div>
                      <label className={labelClass}>
                        Image Alt Text (SEO & Accessibility)
                      </label>
                      <input
                        type="text"
                        className={inputClass}
                        placeholder="e.g., Lush monsoon terrace garden with indoor ferns in Gajraula"
                        value={imageAlt}
                        onChange={(e) => setImageAlt(e.target.value)}
                      />
                      {coverPreviewUrl && !imageAlt.trim() && (
                        <p className="text-[11px] text-amber-700 mt-1 flex items-center gap-1 font-medium">
                          <AlertTriangle className="w-3 h-3" /> Missing alt text reduces image SEO visibility.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelClass}>Image Caption (Optional)</label>
                      <input
                        type="text"
                        className={inputClass}
                        placeholder="Shown below the hero image inside the article..."
                        value={imageCaption}
                        onChange={(e) => setImageCaption(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#f9faf7] p-4 rounded-xl border border-[#c3c8c1]/25 space-y-3">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#434843]">
                  Author Attribution (Google E-E-A-T Signals)
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>
                      <User className="w-3.5 h-3.5 text-[#4a6549]" /> Author Name{' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="e.g., Dr. Aarav Sharma"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Author Role / Credential</label>
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="e.g., Chief Horticulturist"
                      value={authorRole}
                      onChange={(e) => setAuthorRole(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Short Author Bio (Optional)</label>
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="e.g., 12+ years designing sustainable residential landscapes across Uttar Pradesh."
                    value={authorBio}
                    onChange={(e) => setAuthorBio(e.target.value)}
                  />
                </div>
              </div>

              <div className="bg-[#f9faf7] p-4 rounded-xl border border-[#c3c8c1]/25 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#434843] flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-[#4a6549]" /> FAQ Section & Rich Snippet Schema
                    </span>
                    <p className="text-[11px] text-[#434843]/70">
                      Automatically generates Google `FAQPage` JSON-LD structured data on the live article.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addFaq}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#4a6549] bg-white border border-[#4a6549]/30 rounded-lg hover:bg-[#ccebc7]/30 transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add FAQ
                  </button>
                </div>

                {faqs.length === 0 ? (
                  <p className="text-xs italic text-[#434843]/60 py-2">
                    No FAQs added yet. Add 2–4 common reader questions to boost search visibility.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {faqs.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white rounded-xl border border-[#c3c8c1]/30 space-y-2 relative"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4a6549]">
                            Question {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFaq(idx)}
                            className="text-[#434843]/60 hover:text-[#93000a] transition"
                            title="Remove FAQ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          className={inputClass}
                          placeholder="Question (e.g., How often should I water terrace plants in summer?)"
                          value={item.question}
                          onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                        />
                        <textarea
                          rows={2}
                          className={`${inputClass} resize-y`}
                          placeholder="Clear, concise answer..."
                          value={item.answer}
                          onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="space-y-5">
              <div className="bg-[#f9faf7] p-4 rounded-xl border border-[#c3c8c1]/25 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#434843] flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5 text-[#4a6549]" /> Live Google Search Preview
                  </span>
                  <div className="inline-flex bg-white p-0.5 rounded-lg border border-[#c3c8c1]/30">
                    <button
                      type="button"
                      onClick={() => setSerpDevice('desktop')}
                      className={`p-1.5 rounded-md transition ${
                        serpDevice === 'desktop' ? 'bg-[#4a6549] text-white' : 'text-[#434843]'
                      }`}
                      title="Desktop preview"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSerpDevice('mobile')}
                      className={`p-1.5 rounded-md transition ${
                        serpDevice === 'mobile' ? 'bg-[#4a6549] text-white' : 'text-[#434843]'
                      }`}
                      title="Mobile preview"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  className={`bg-white p-4 rounded-xl border border-[#c3c8c1]/30 shadow-sm ${
                    serpDevice === 'mobile' ? 'max-w-[360px]' : 'w-full'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-[#ccebc7] text-[#1a4331] flex items-center justify-center text-[10px] font-bold">
                      EG
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-[#202124] leading-tight">Eco Green Garden</div>
                      <div className="text-[11px] text-[#4d5156] truncate">
                        {SITE_URL} › blog › {effectiveSlug}
                      </div>
                    </div>
                  </div>
                  <div className="text-[#1a0dab] text-[17px] leading-snug font-medium line-clamp-2 hover:underline cursor-default">
                    {effectiveSeoTitle}
                  </div>
                  <p className="text-[#4d5156] text-[13px] leading-relaxed mt-1 line-clamp-2">
                    {effectiveMetaDesc}
                  </p>
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  <Sparkles className="w-3.5 h-3.5 text-[#4a6549]" /> Focus Keyword (Primary Target)
                </label>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="e.g., monsoon plant care"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                />
                <p className="text-[11px] text-[#434843]/70 mt-1">
                  Used by the live SEO analyzer to check placement across title, URL slug, meta description, and body.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold text-[#434843] uppercase tracking-wider">
                    Meta / SEO Title
                  </label>
                  <button
                    type="button"
                    onClick={() => setSeoTitle(title.slice(0, 60))}
                    className="text-[11px] font-semibold text-[#4a6549] hover:underline"
                  >
                    Copy from Title
                  </button>
                </div>
                <input
                  type="text"
                  className={inputClass}
                  placeholder="Custom title shown in Google search results..."
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                />
                <LengthMeter
                  valueLength={(seoTitle || title).length}
                  idealMin={50}
                  idealMax={60}
                  max={70}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold text-[#434843] uppercase tracking-wider">
                    Meta Description
                  </label>
                  <button
                    type="button"
                    onClick={() => setMetaDescription((summary || paragraph).slice(0, 158).trim())}
                    className="text-[11px] font-semibold text-[#4a6549] hover:underline"
                  >
                    Copy from Summary
                  </button>
                </div>
                <textarea
                  rows={3}
                  className={`${inputClass} resize-y`}
                  placeholder="Compelling 120–160 character summary encouraging search users to click..."
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                />
                <LengthMeter
                  valueLength={(metaDescription || summary).length}
                  idealMin={120}
                  idealMax={160}
                  max={180}
                />
              </div>

              <div>
                <label className={labelClass}>
                  <Tag className="w-3.5 h-3.5 text-[#4a6549]" /> Secondary / Meta Keywords
                </label>
                <ChipInput
                  values={metaKeywords}
                  onChange={setMetaKeywords}
                  placeholder="Add keyword & press Enter (e.g., terrace garden india, organic compost)"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Canonical URL</label>
                  <input
                    type="url"
                    className={inputClass}
                    placeholder={`${SITE_URL}/blog/${effectiveSlug}`}
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                  />
                  <p className="text-[11px] text-[#434843]/70 mt-1">
                    Leave blank to auto-use the default post URL.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Robots Meta Directive</label>
                  <select
                    className={inputClass}
                    value={robots}
                    onChange={(e) => setRobots(e.target.value)}
                  >
                    {ROBOTS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-[#434843]/70 mt-1">
                    {ROBOTS_OPTIONS.find((r) => r.value === robots)?.hint}
                  </p>
                </div>
              </div>

              <div className="bg-[#f9faf7] p-4 rounded-xl border border-[#c3c8c1]/25 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#434843] flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5 text-[#4a6549]" /> Schema.org Markup Type
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSchemaPreview((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4a6549] hover:underline self-start sm:self-auto"
                  >
                    {showSchemaPreview ? 'Hide JSON-LD' : 'Preview JSON-LD'}
                    {showSchemaPreview ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <select
                  className={inputClass}
                  value={schemaType}
                  onChange={(e) => setSchemaType(e.target.value)}
                >
                  {SCHEMA_TYPES.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>

                {showSchemaPreview && (
                  <pre className="p-3 bg-[#191c1b] text-[#ccebc7] rounded-xl text-[11px] overflow-x-auto max-h-64 font-mono leading-relaxed">
                    {JSON.stringify(schemaPreviewObject, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-5">
              <div className="bg-[#f9faf7] p-4 rounded-xl border border-[#c3c8c1]/25 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#434843] flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-[#4a6549]" /> Social Share Card Preview (Facebook / LinkedIn / WhatsApp / X)
                </span>
                <div className="max-w-lg bg-white rounded-xl overflow-hidden border border-[#c3c8c1]/40 shadow-sm">
                  <div className="h-44 bg-[#f3f4f1] flex items-center justify-center overflow-hidden">
                    {ogPreviewUrl ? (
                      <img
                        src={ogPreviewUrl}
                        alt="Open Graph preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-[#434843]/50">
                        Upload cover or OG image (1200×630 recommended)
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 border-t border-[#c3c8c1]/20">
                    <div className="text-[10px] uppercase tracking-wider text-[#434843]/70">
                      ecogreengarden.in
                    </div>
                    <div className="text-sm font-bold text-[#061b0e] mt-0.5 line-clamp-1">
                      {effectiveOgTitle}
                    </div>
                    <p className="text-xs text-[#434843] mt-0.5 line-clamp-2">
                      {effectiveOgDesc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Open Graph Title (og:title)</label>
                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Leave blank to inherit SEO Title / Headline"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label className={labelClass}>Open Graph Description (og:description)</label>
                  <textarea
                    rows={2}
                    className={`${inputClass} resize-y`}
                    placeholder="Leave blank to inherit Meta Description / Summary"
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                  />
                </div>

                <div className="bg-[#f9faf7] p-4 rounded-xl border border-[#c3c8c1]/25">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#434843] mb-2">
                    Custom Social / OG Image (Optional)
                  </span>
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="group flex flex-col items-center justify-center w-40 h-24 bg-white border-2 border-dashed border-[#c3c8c1]/70 hover:border-[#4a6549] rounded-xl cursor-pointer transition overflow-hidden">
                      {customOgPreviewUrl ? (
                        <img
                          src={customOgPreviewUrl}
                          alt="Custom OG preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-2">
                          <Upload className="w-4 h-4 mx-auto text-[#434843]/60 group-hover:text-[#4a6549]" />
                          <span className="text-[10px] font-semibold text-[#434843]/70">
                            1200×630 OG
                          </span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setOgFile(e.target.files[0]);
                            setRemoveOg(false);
                          }
                        }}
                      />
                    </label>
                    <div className="space-y-1.5">
                      <p className="text-xs text-[#434843]">
                        Defaults automatically to your featured cover image if omitted.
                      </p>
                      {customOgPreviewUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setOgFile(null);
                            setRemoveOg(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#93000a] bg-[#ffdad6] border border-[#ffb4ab] rounded-lg"
                        >
                          <X className="w-3 h-3" /> Use Cover Image Instead
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#c3c8c1]/25 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#061b0e]">
                  X / Twitter Card Settings
                </h4>
                <div>
                  <label className={labelClass}>Card Format</label>
                  <select
                    className={inputClass}
                    value={twitterCard}
                    onChange={(e) => setTwitterCard(e.target.value)}
                  >
                    <option value="summary_large_image">Summary Card with Large Image (Recommended)</option>
                    <option value="summary">Standard Summary Card</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Twitter Title (Optional)</label>
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="Inherits OG / SEO title"
                      value={twitterTitle}
                      onChange={(e) => setTwitterTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Twitter Description (Optional)</label>
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="Inherits OG / meta description"
                      value={twitterDescription}
                      onChange={(e) => setTwitterDescription(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-5 xl:sticky xl:top-6">
          <div className="bg-[#f9faf7] p-5 rounded-xl border border-[#c3c8c1]/30 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#061b0e]">
                Publishing Control
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase rounded-full border ${currentStatusBadge.bg}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${currentStatusBadge.dot}`} />
                {currentStatusBadge.label}
              </span>
            </div>

            {mode === 'edit' && initialBlog && (
              <div className="text-[11px] text-[#434843] space-y-1 bg-white p-3 rounded-lg border border-[#c3c8c1]/25">
                {initialBlog.publishedAt && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#434843]/70">Published:</span>
                    <span className="font-medium">{formatDateTimeReadable(initialBlog.publishedAt)}</span>
                  </div>
                )}
                {initialBlog.scheduledAt && status === 'scheduled' && (
                  <div className="flex justify-between gap-2">
                    <span className="text-amber-700 font-medium">Scheduled:</span>
                    <span className="font-semibold text-amber-800">
                      {formatDateTimeReadable(initialBlog.scheduledAt)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#434843]/70">Last Updated:</span>
                  <span className="font-medium">
                    {formatDateTimeReadable(initialBlog.lastModifiedAt || initialBlog.updatedAt)}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowSchedulePicker((v) => !v)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                  showSchedulePicker
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-white border-[#c3c8c1]/40 text-[#434843] hover:border-[#4a6549]/40'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" /> Schedule Publish Time
                </span>
                {showSchedulePicker ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {showSchedulePicker && (
                <div className="bg-white p-3 rounded-xl border border-amber-200 space-y-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Publish Date & Time (Local)
                  </label>
                  <input
                    type="datetime-local"
                    min={toDateTimeLocalValue(new Date(Date.now() + 60 * 1000))}
                    value={scheduledAtInput}
                    onChange={(e) => setScheduledAtInput(e.target.value)}
                    className="w-full px-3 py-2 bg-[#fffdf8] border border-amber-200 rounded-lg text-xs text-[#191c1b] outline-none focus:border-amber-500"
                  />
                  <p className="text-[10px] text-amber-800/80 leading-relaxed">
                    Post stays hidden from the public site until this time arrives, then goes live automatically.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#c3c8c1]/25">
              <button
                type="button"
                disabled={Boolean(submittingAction)}
                onClick={() => submitWithStatus('published')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#4a6549] hover:bg-[#3b503a] shadow-sm transition disabled:opacity-60"
              >
                {submittingAction === 'published' ? (
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                {mode === 'edit' && status === 'published' ? 'Update Published Post' : 'Publish Now'}
              </button>

              <button
                type="button"
                disabled={Boolean(submittingAction)}
                onClick={() => {
                  if (!showSchedulePicker) {
                    setShowSchedulePicker(true);
                    toast.info('Pick your desired date & time, then click Schedule Post again.');
                    return;
                  }
                  submitWithStatus('scheduled');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200/80 border border-amber-300/80 transition disabled:opacity-60"
              >
                {submittingAction === 'scheduled' ? (
                  <span className="w-3.5 h-3.5 border-2 border-amber-800/30 border-t-amber-800 rounded-full animate-spin" />
                ) : (
                  <CalendarClock className="w-3.5 h-3.5" />
                )}
                {mode === 'edit' && status === 'scheduled' ? 'Update Schedule' : 'Schedule Post'}
              </button>

              <button
                type="button"
                disabled={Boolean(submittingAction)}
                onClick={() => submitWithStatus('draft')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#191c1b] bg-white hover:bg-[#f3f4f1] border border-[#c3c8c1]/50 transition disabled:opacity-60"
              >
                {submittingAction === 'draft' ? (
                  <span className="w-3.5 h-3.5 border-2 border-[#434843]/30 border-t-[#434843] rounded-full animate-spin" />
                ) : mode === 'edit' && status === 'published' ? (
                  <RotateCcw className="w-3.5 h-3.5" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                {mode === 'edit' && status === 'published'
                  ? 'Revert to Draft'
                  : 'Save Draft'}
              </button>

              {onCancel && (
                <button
                  type="button"
                  disabled={Boolean(submittingAction)}
                  onClick={onCancel}
                  className="w-full py-2 text-xs font-semibold text-[#434843] hover:text-[#061b0e] transition"
                >
                  Cancel & Return to List
                </button>
              )}
            </div>
          </div>

          <div className="bg-[#f9faf7] p-5 rounded-xl border border-[#c3c8c1]/30 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#061b0e] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#4a6549]" /> Live SEO Score
              </h3>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${scoreColor}`}>
                {seoReport.label}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-['EB_Garamond'] font-semibold text-[#061b0e]">
                  {seoReport.score}
                  <span className="text-sm font-sans text-[#434843]/70 font-normal"> / 100</span>
                </span>
                <span className="text-[11px] text-[#434843]">
                  {seoReport.checks.filter((c) => c.status === 'pass').length}/{seoReport.checks.length} passed
                </span>
              </div>
              <div className="h-2 w-full bg-[#e6eae2] rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${scoreBarColor}`}
                  style={{ width: `${seoReport.score}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSeoChecks((v) => !v)}
              className="w-full flex items-center justify-between pt-2 border-t border-[#c3c8c1]/25 text-[11px] font-semibold text-[#434843] hover:text-[#061b0e]"
            >
              <span>SEO Checklist Breakdown</span>
              {showSeoChecks ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showSeoChecks && (
              <ul className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {seoReport.checks.map((check) => (
                  <li key={check.id} className="flex items-start gap-2 text-xs">
                    {check.status === 'pass' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2d6a36] shrink-0 mt-0.5" />
                    ) : check.status === 'warn' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#93000a] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-[#191c1b] leading-snug">{check.label}</div>
                      <div className="text-[11px] text-[#434843]/80 leading-snug">{check.tip}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default BlogEditorForm;
