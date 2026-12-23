export const slugifyTitle = (value = '') => {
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

export const getBlogSlug = (post = {}) => {
  const explicit = String(post?.slug || '').trim().toLowerCase();
  if (explicit) return explicit;
  const fromTitle = slugifyTitle(post?.title || '');
  if (fromTitle) return fromTitle;
  return String(post?._id || post?.id || '');
};

export const parseBlogTimestamp = (post = {}) => {
  // Prefer reliable ISO timestamps first
  for (const candidate of [post.publishedAt, post.createdAt, post.updatedAt]) {
    if (candidate) {
      const ts = new Date(candidate).getTime();
      if (!Number.isNaN(ts)) return ts;
    }
  }

  // Fallback for legacy display date strings (e.g., '23/7/2026' or '12 July 2024')
  const rawDate = String(post?.date || '').trim();
  if (rawDate) {
    const slashMatch = rawDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slashMatch) {
      const [, day, month, year] = slashMatch;
      const ts = new Date(Number(year), Number(month) - 1, Number(day)).getTime();
      if (!Number.isNaN(ts)) return ts;
    }
    const parsed = new Date(rawDate).getTime();
    if (!Number.isNaN(parsed)) return parsed;
  }

  // Fallback: MongoDB ObjectId embeds creation timestamp in its first 8 hex chars
  const id = String(post?._id || '');
  if (/^[a-f0-9]{24}$/i.test(id)) {
    return parseInt(id.slice(0, 8), 16) * 1000;
  }

  return 0;
};

export const sortBlogsLatestFirst = (posts = []) => {
  return [...posts].sort((a, b) => {
    const featDiff = Number(Boolean(b?.featured)) - Number(Boolean(a?.featured));
    if (featDiff !== 0) return featDiff;
    return parseBlogTimestamp(b) - parseBlogTimestamp(a);
  });
};
