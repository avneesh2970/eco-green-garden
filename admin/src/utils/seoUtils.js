export const SITE_URL = 'https://ecogreengarden.in';

export const CATEGORY_PRESETS = [
  'Plant Care',
  'Gardening Tips',
  'Events',
  'New Arrivals',
  'Landscaping',
  'Sustainability',
  'Seasonal Plants',
  'Nursery News',
  'Terrace Garden',
  'Indoor Plants',
];

export const ROBOTS_OPTIONS = [
  { value: 'index, follow', label: 'Index, Follow (Recommended)', hint: 'Search engines index this page and follow links.' },
  { value: 'noindex, follow', label: 'Noindex, Follow', hint: 'Hide from search results, still follow links.' },
  { value: 'index, nofollow', label: 'Index, Nofollow', hint: 'Index this page, do not pass link equity.' },
  { value: 'noindex, nofollow', label: 'Noindex, Nofollow', hint: 'Completely hide from search crawlers.' },
];

export const SCHEMA_TYPES = [
  { value: 'BlogPosting', label: 'BlogPosting (Standard Blog Guide)' },
  { value: 'NewsArticle', label: 'NewsArticle (News & Announcements)' },
  { value: 'Article', label: 'Article (Editorial Feature)' },
  { value: 'HowTo', label: 'HowTo (Step-by-step Tutorial)' },
];

export const slugify = (value = '') => {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
};

export const countWords = (text = '') => {
  const cleaned = String(text)
    .replace(/[#*_>`~[\]()]/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
};

export const estimateReadTime = (wordCount) => {
  const minutes = Math.max(1, Math.ceil((wordCount || 0) / 200));
  return `${minutes} min read`;
};

export const toDateTimeLocalValue = (dateInput) => {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatDateTimeReadable = (dateInput) => {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getDefaultScheduleInput = () => {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return toDateTimeLocalValue(d);
};

/**
 * Computes a realistic SEO readiness score (0–100) and itemized checklist.
 */
export const analyzeSeo = (post = {}) => {
  const title = (post.title || '').trim();
  const seoTitle = (post.seoTitle || title).trim();
  const slug = (post.slug || '').trim().toLowerCase();
  const metaDesc = (post.metaDescription || post.summary || '').trim();
  const summary = (post.summary || '').trim();
  const paragraph = (post.paragraph || '').trim();
  const focusKw = (post.focusKeyword || '').trim().toLowerCase();
  const imageAlt = (post.imageAlt || '').trim();
  const hasImage = Boolean(post.image || post.hasCoverImage);
  const category = (post.category || '').trim();
  const tags = Array.isArray(post.tags) ? post.tags.filter(Boolean) : [];
  const author = (post.author || '').trim();
  const wordCount = countWords(paragraph);

  const checks = [];
  let earned = 0;
  let totalWeight = 0;

  const addCheck = (id, label, status, weight, tip) => {
    totalWeight += weight;
    if (status === 'pass') earned += weight;
    else if (status === 'warn') earned += weight * 0.5;
    checks.push({ id, label, status, tip });
  };

  // 1. Focus keyword defined
  addCheck(
    'focus-keyword',
    'Focus keyword set',
    focusKw.length >= 2 ? 'pass' : 'fail',
    10,
    focusKw.length >= 2
      ? `Targeting "${post.focusKeyword.trim()}".`
      : 'Add a primary focus keyword to measure content targeting.'
  );

  // 2. Focus keyword in SEO title / H1
  if (focusKw.length >= 2) {
    const inTitle = seoTitle.toLowerCase().includes(focusKw) || title.toLowerCase().includes(focusKw);
    addCheck(
      'kw-title',
      'Focus keyword in title',
      inTitle ? 'pass' : 'fail',
      10,
      inTitle
        ? 'Great! Your focus keyword appears in the title.'
        : 'Include your focus keyword near the start of the title or SEO title.'
    );

    const kwSlug = slugify(focusKw);
    const inSlug = slug.includes(kwSlug) || slug.includes(focusKw.replace(/\s+/g, '-'));
    addCheck(
      'kw-slug',
      'Focus keyword in URL slug',
      inSlug ? 'pass' : 'warn',
      8,
      inSlug
        ? 'URL slug contains your target keyword.'
        : 'Add your focus keyword to the URL slug for stronger relevance.'
    );

    const inDesc = metaDesc.toLowerCase().includes(focusKw);
    addCheck(
      'kw-desc',
      'Focus keyword in meta description',
      inDesc ? 'pass' : 'warn',
      8,
      inDesc
        ? 'Meta description matches your focus keyword.'
        : 'Weave your focus keyword naturally into the meta description.'
    );

    const inBody = paragraph.toLowerCase().includes(focusKw);
    addCheck(
      'kw-body',
      'Focus keyword in content',
      inBody ? 'pass' : 'fail',
      8,
      inBody
        ? 'Focus keyword appears in the article body.'
        : 'Mention your focus keyword naturally in the opening paragraph and body.'
    );
  }

  // 3. SEO Title length (50–60 ideal)
  const titleLen = seoTitle.length;
  addCheck(
    'title-length',
    `SEO title length (${titleLen}/60 chars)`,
    titleLen >= 45 && titleLen <= 62 ? 'pass' : titleLen >= 25 && titleLen <= 70 ? 'warn' : 'fail',
    12,
    titleLen >= 45 && titleLen <= 62
      ? 'Ideal length for Google search snippets.'
      : titleLen < 45
      ? 'Aim for 50–60 characters to maximize click-through rate.'
      : 'Title may get truncated in Google search results. Keep under 60 chars.'
  );

  // 4. Meta Description length (120–160 ideal)
  const descLen = metaDesc.length;
  addCheck(
    'meta-desc-length',
    `Meta description (${descLen}/160 chars)`,
    descLen >= 120 && descLen <= 160 ? 'pass' : descLen >= 70 && descLen <= 170 ? 'warn' : 'fail',
    12,
    descLen >= 120 && descLen <= 160
      ? 'Optimal length for search result snippets.'
      : descLen < 120
      ? 'Write 120–160 characters summarizing value for searchers.'
      : 'Description may be truncated. Trim to 160 characters or fewer.'
  );

  // 5. URL slug hygiene
  const slugOk = slug.length > 0 && slug.length <= 75 && /^[a-z0-9-]+$/.test(slug);
  addCheck(
    'slug-quality',
    'SEO-friendly URL slug',
    slugOk ? 'pass' : slug.length > 0 ? 'warn' : 'fail',
    8,
    slugOk
      ? `Clean URL: /blog/${slug}`
      : 'Use a short lowercase slug with hyphens only (under 75 chars).'
  );

  // 6. Featured image + Alt text
  addCheck(
    'image-alt',
    'Cover image & alt text',
    hasImage && imageAlt.length >= 5 ? 'pass' : hasImage ? 'warn' : 'fail',
    10,
    hasImage && imageAlt.length >= 5
      ? 'Image has descriptive alt text for Image SEO & accessibility.'
      : hasImage
      ? 'Add descriptive alt text to your featured image.'
      : 'Upload a featured cover image for stronger social and Discover cards.'
  );

  // 7. Content depth
  addCheck(
    'content-length',
    `Content depth (${wordCount} words)`,
    wordCount >= 500 ? 'pass' : wordCount >= 250 ? 'warn' : 'fail',
    10,
    wordCount >= 500
      ? 'Comprehensive length for organic search ranking.'
      : wordCount >= 250
      ? 'Good start—aim for 500+ words for competitive topics.'
      : 'Expand your article to at least 300–500 words.'
  );

  // 8. Summary / Excerpt
  addCheck(
    'summary',
    'Excerpt / summary provided',
    summary.length >= 40 ? 'pass' : summary.length > 0 ? 'warn' : 'fail',
    5,
    summary.length >= 40
      ? 'Appears nicely on blog cards and article lead-in.'
      : 'Add a concise 1–2 sentence summary for readers and previews.'
  );

  // 9. Taxonomy (category + tags)
  addCheck(
    'taxonomy',
    'Category & tags assigned',
    category && tags.length > 0 ? 'pass' : category ? 'warn' : 'fail',
    5,
    category && tags.length > 0
      ? `${category} · ${tags.length} tag${tags.length > 1 ? 's' : ''}`
      : 'Assign a category and at least 1 relevant tag.'
  );

  // 10. Author (E-E-A-T)
  addCheck(
    'author',
    'Author attribution (E-E-A-T)',
    author.length >= 2 ? 'pass' : 'fail',
    4,
    author.length >= 2
      ? `Attributed to ${author}.`
      : 'Add an author name to strengthen Google E-E-A-T signals.'
  );

  const score = totalWeight > 0 ? Math.round((earned / totalWeight) * 100) : 0;
  const level = score >= 80 ? 'good' : score >= 50 ? 'ok' : 'poor';
  const label = score >= 80 ? 'SEO Ready' : score >= 50 ? 'Needs Polish' : 'Needs Work';

  return { score, level, label, checks, wordCount };
};
