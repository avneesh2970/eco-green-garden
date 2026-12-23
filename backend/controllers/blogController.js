import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import blogModel from "../models/blogModel.js";

const VALID_STATUSES = ["draft", "scheduled", "published"];
const VALID_POST_TYPES = ["blog", "news"];
const VALID_ROBOTS = [
    "index, follow",
    "noindex, follow",
    "index, nofollow",
    "noindex, nofollow"
];
const VALID_SCHEMA_TYPES = ["BlogPosting", "Article", "NewsArticle", "HowTo"];
const VALID_TWITTER_CARDS = ["summary_large_image", "summary"];

const formatDisplayDate = (dateInput = new Date()) => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
    return d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

const slugify = (value = "") => {
    return String(value)
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 90);
};

const ensureUniqueSlug = async (rawSlug, title, excludeId = null) => {
    const base = slugify(rawSlug || title) || `post-${Date.now()}`;
    let candidate = base;
    let counter = 2;

    while (true) {
        const query = { slug: candidate };
        if (excludeId && mongoose.Types.ObjectId.isValid(excludeId)) {
            query._id = { $ne: excludeId };
        }
        const existing = await blogModel.findOne(query).select("_id").lean();
        if (!existing) return candidate;
        candidate = `${base}-${counter}`;
        counter += 1;
    }
};

const parseStringArray = (value) => {
    if (Array.isArray(value)) {
        return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))];
    }
    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return [];
        if (trimmed.startsWith("[")) {
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    return [...new Set(parsed.map((item) => String(item).trim()).filter(Boolean))];
                }
            } catch {
                // Fall back to comma split
            }
        }
        return [...new Set(trimmed.split(",").map((item) => item.trim()).filter(Boolean))];
    }
    return [];
};

const parseFaqs = (value) => {
    if (!value) return [];
    let raw = value;
    if (typeof value === "string") {
        try {
            raw = JSON.parse(value);
        } catch {
            return [];
        }
    }
    if (!Array.isArray(raw)) return [];
    return raw
        .map((item) => ({
            question: String(item?.question || "").trim(),
            answer: String(item?.answer || "").trim()
        }))
        .filter((item) => item.question && item.answer);
};

const parseBoolean = (value) => {
    if (typeof value === "boolean") return value;
    return value === "true" || value === "1";
};

const computeWordCount = (text = "") => {
    const cleaned = String(text)
        .replace(/[#*_>`~\[\]()]/g, " ")
        .trim();
    if (!cleaned) return 0;
    return cleaned.split(/\s+/).filter(Boolean).length;
};

const computeReadTime = (wordCount) => {
    const minutes = Math.max(1, Math.ceil(wordCount / 200));
    return `${minutes} min read`;
};

const isAdminRequest = (req) => {
    try {
        const { token } = req.headers;
        if (!token) return false;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded?.role === "admin";
    } catch {
        return false;
    }
};

// Serverless-safe automatic promoter for scheduled posts whose time has arrived
const promoteDueScheduledBlogs = async () => {
    const now = new Date();
    const dueBlogs = await blogModel
        .find({
            status: "scheduled",
            scheduledAt: { $ne: null, $lte: now }
        })
        .select("_id scheduledAt")
        .lean();

    if (!dueBlogs.length) return 0;

    const ops = dueBlogs.map((doc) => {
        const pubDate = doc.scheduledAt || now;
        return {
            updateOne: {
                filter: { _id: doc._id, status: "scheduled" },
                update: {
                    $set: {
                        status: "published",
                        publishedAt: pubDate,
                        date: formatDisplayDate(pubDate),
                        lastModifiedAt: now
                    }
                }
            }
        };
    });

    await blogModel.bulkWrite(ops);
    return dueBlogs.length;
};

const sanitizeEnum = (val, allowed, fallback) =>
    allowed.includes(val) ? val : fallback;

const uploadFileIfPresent = async (files, fieldName) => {
    const file = files?.[fieldName]?.[0];
    if (!file) return null;
    const result = await cloudinary.uploader.upload(file.path, {
        resource_type: "image"
    });
    return result.secure_url;
};

const normalizeBlogFields = async (body, existingBlog = null, files = null) => {
    const now = new Date();

    const title = body.title !== undefined ? String(body.title).trim() : (existingBlog?.title || "");
    const status = sanitizeEnum(
        body.status,
        VALID_STATUSES,
        existingBlog?.status || "published"
    );
    const postType = sanitizeEnum(
        body.postType,
        VALID_POST_TYPES,
        existingBlog?.postType || "blog"
    );
    const defaultSchema = postType === "news" ? "NewsArticle" : "BlogPosting";
    const schemaType = sanitizeEnum(
        body.schemaType,
        VALID_SCHEMA_TYPES,
        existingBlog?.schemaType || defaultSchema
    );
    const robots = sanitizeEnum(
        body.robots,
        VALID_ROBOTS,
        existingBlog?.robots || "index, follow"
    );
    const twitterCard = sanitizeEnum(
        body.twitterCard,
        VALID_TWITTER_CARDS,
        existingBlog?.twitterCard || "summary_large_image"
    );

    const paragraph = body.paragraph !== undefined
        ? String(body.paragraph)
        : (existingBlog?.paragraph || "");
    const wordCount = computeWordCount(paragraph);
    const rawReadTime = body.readTime !== undefined ? String(body.readTime).trim() : "";
    const readTime = rawReadTime || existingBlog?.readTime || computeReadTime(wordCount);

    const author = body.author !== undefined
        ? String(body.author).trim()
        : (existingBlog?.author || "");
    const category = body.category !== undefined
        ? (String(body.category).trim() || "General")
        : (existingBlog?.category || "General");
    const summary = body.summary !== undefined
        ? String(body.summary).trim()
        : (existingBlog?.summary || "");
    const metaDescription = body.metaDescription !== undefined
        ? String(body.metaDescription).trim()
        : (existingBlog?.metaDescription || "");

    // Validate required fields based on target publishing status
    if (!title) {
        return { error: "Title is required." };
    }

    if (status === "published" || status === "scheduled") {
        if (!author) {
            return { error: "Author name is required before publishing or scheduling." };
        }
        if (!paragraph.trim()) {
            return { error: "Article content is required before publishing or scheduling." };
        }
    }

    let scheduledAt = existingBlog?.scheduledAt || null;
    let publishedAt = existingBlog?.publishedAt || null;
    let date = body.date ? String(body.date).trim() : (existingBlog?.date || formatDisplayDate(now));

    if (status === "scheduled") {
        if (!body.scheduledAt && !existingBlog?.scheduledAt) {
            return { error: "Please select a schedule date and time." };
        }
        const parsedSchedule = new Date(body.scheduledAt || existingBlog.scheduledAt);
        if (Number.isNaN(parsedSchedule.getTime())) {
            return { error: "Invalid schedule date and time." };
        }
        if (parsedSchedule <= now) {
            return { error: "Scheduled date and time must be in the future. Use Publish Now to publish immediately." };
        }
        scheduledAt = parsedSchedule;
        publishedAt = null;
        date = formatDisplayDate(parsedSchedule);
    } else if (status === "published") {
        scheduledAt = null;
        if (!publishedAt) {
            publishedAt = now;
            date = body.date ? String(body.date).trim() : formatDisplayDate(now);
        }
    } else {
        // Draft
        if (body.scheduledAt === "" || body.scheduledAt === null || body.clearSchedule === "true") {
            scheduledAt = null;
        } else if (body.scheduledAt) {
            const parsedSchedule = new Date(body.scheduledAt);
            scheduledAt = Number.isNaN(parsedSchedule.getTime()) ? null : parsedSchedule;
        }
        if (!existingBlog) {
            publishedAt = null;
            date = formatDisplayDate(now);
        }
    }

    // Handle uploaded images
    const uploadedCover = await uploadFileIfPresent(files, "image");
    const uploadedOg = await uploadFileIfPresent(files, "ogImageFile");

    let image = uploadedCover !== null
        ? uploadedCover
        : (body.removeImage === "true" ? "" : (existingBlog?.image || ""));

    let ogImage = uploadedOg !== null
        ? uploadedOg
        : (body.removeOgImage === "true"
            ? ""
            : (body.ogImage !== undefined ? String(body.ogImage).trim() : (existingBlog?.ogImage || "")));

    // Slug generation (preserve existing slug if user didn't pass a new one on edit)
    const slugInput = body.slug !== undefined && String(body.slug).trim() !== ""
        ? String(body.slug).trim()
        : (existingBlog?.slug || title);
    const slug = await ensureUniqueSlug(slugInput, title, existingBlog?._id);

    const data = {
        postType,
        category,
        tags: body.tags !== undefined ? parseStringArray(body.tags) : (existingBlog?.tags || []),
        featured: body.featured !== undefined ? parseBoolean(body.featured) : Boolean(existingBlog?.featured),
        title,
        slug,
        summary: summary || (status === "published" ? (metaDescription || paragraph.slice(0, 155).trim()) : ""),
        paragraph,
        date,
        author: author || "Eco Green Garden Team",
        authorRole: body.authorRole !== undefined ? String(body.authorRole).trim() : (existingBlog?.authorRole || ""),
        authorBio: body.authorBio !== undefined ? String(body.authorBio).trim() : (existingBlog?.authorBio || ""),
        readTime,
        wordCount,
        image,
        imageAlt: body.imageAlt !== undefined ? String(body.imageAlt).trim() : (existingBlog?.imageAlt || ""),
        imageCaption: body.imageCaption !== undefined ? String(body.imageCaption).trim() : (existingBlog?.imageCaption || ""),
        faqs: body.faqs !== undefined ? parseFaqs(body.faqs) : (existingBlog?.faqs || []),
        seoTitle: body.seoTitle !== undefined ? String(body.seoTitle).trim() : (existingBlog?.seoTitle || ""),
        metaDescription,
        focusKeyword: body.focusKeyword !== undefined ? String(body.focusKeyword).trim() : (existingBlog?.focusKeyword || ""),
        metaKeywords: body.metaKeywords !== undefined ? parseStringArray(body.metaKeywords) : (existingBlog?.metaKeywords || []),
        canonicalUrl: body.canonicalUrl !== undefined ? String(body.canonicalUrl).trim() : (existingBlog?.canonicalUrl || ""),
        robots,
        schemaType,
        ogTitle: body.ogTitle !== undefined ? String(body.ogTitle).trim() : (existingBlog?.ogTitle || ""),
        ogDescription: body.ogDescription !== undefined ? String(body.ogDescription).trim() : (existingBlog?.ogDescription || ""),
        ogImage,
        twitterCard,
        twitterTitle: body.twitterTitle !== undefined ? String(body.twitterTitle).trim() : (existingBlog?.twitterTitle || ""),
        twitterDescription: body.twitterDescription !== undefined ? String(body.twitterDescription).trim() : (existingBlog?.twitterDescription || ""),
        status,
        scheduledAt,
        publishedAt,
        lastModifiedAt: now
    };

    return { data };
};

// Add Blog / News Entry
const addBlog = async (req, res) => {
    try {
        const { data, error } = await normalizeBlogFields(req.body, null, req.files);
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const blog = new blogModel(data);
        await blog.save();

        const statusMessage =
            data.status === "draft"
                ? "Draft saved successfully"
                : data.status === "scheduled"
                ? "Post scheduled successfully"
                : "Post published successfully";

        res.json({
            success: true,
            message: statusMessage,
            blog
        });
    } catch (error) {
        console.error("addBlog error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Public List Blogs (only published posts + legacy posts without status)
const listBlogs = async (req, res) => {
    try {
        await promoteDueScheduledBlogs();

        const filter = {
            $or: [{ status: "published" }, { status: { $exists: false } }]
        };

        if (req.query.type && VALID_POST_TYPES.includes(req.query.type)) {
            if (req.query.type === "blog") {
                filter.$and = [
                    { $or: [{ postType: "blog" }, { postType: { $exists: false } }] }
                ];
            } else {
                filter.postType = req.query.type;
            }
        }

        if (req.query.category && req.query.category.toLowerCase() !== "all") {
            filter.category = new RegExp(`^${req.query.category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
        }

        const blogs = await blogModel
            .find(filter)
            .sort({ featured: -1, publishedAt: -1, createdAt: -1 });

        res.json({ success: true, blogs });
    } catch (error) {
        console.error("listBlogs error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin List Blogs (all statuses: draft, scheduled, published)
const adminListBlogs = async (req, res) => {
    try {
        await promoteDueScheduledBlogs();

        const blogs = await blogModel
            .find({})
            .sort({ updatedAt: -1, createdAt: -1 });

        const counts = blogs.reduce(
            (acc, item) => {
                const st = item.status || "published";
                acc.all += 1;
                if (st === "draft") acc.draft += 1;
                else if (st === "scheduled") acc.scheduled += 1;
                else acc.published += 1;
                return acc;
            },
            { all: 0, published: 0, scheduled: 0, draft: 0 }
        );

        res.json({ success: true, blogs, counts });
    } catch (error) {
        console.error("adminListBlogs error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Remove Blog
const removeBlog = async (req, res) => {
    try {
        const deleted = await blogModel.findByIdAndDelete(req.body.id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }
        res.json({
            success: true,
            message: "Post removed permanently"
        });
    } catch (error) {
        console.error("removeBlog error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Fetch Single Blog by ObjectId or SEO Slug
const singleBlog = async (req, res) => {
    try {
        await promoteDueScheduledBlogs();
        const { id } = req.params;

        let blog = null;
        if (mongoose.Types.ObjectId.isValid(id)) {
            blog = await blogModel.findById(id);
        }
        if (!blog) {
            blog = await blogModel.findOne({ slug: String(id).toLowerCase().trim() });
        }

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        const effectiveStatus = blog.status || "published";
        if (effectiveStatus !== "published" && !isAdminRequest(req)) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        res.json({
            success: true,
            blog
        });
    } catch (error) {
        console.error("singleBlog error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Blog / News Entry
const updateBlog = async (req, res) => {
    try {
        const { id } = req.body;
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid blog ID" });
        }

        const currentBlog = await blogModel.findById(id);
        if (!currentBlog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        const { data, error } = await normalizeBlogFields(req.body, currentBlog, req.files);
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const updatedBlog = await blogModel.findByIdAndUpdate(id, { $set: data }, { new: true });

        const statusMessage =
            data.status === "draft"
                ? "Draft updated successfully"
                : data.status === "scheduled"
                ? "Schedule updated successfully"
                : "Published post updated successfully";

        res.json({
            success: true,
            message: statusMessage,
            blog: updatedBlog
        });
    } catch (error) {
        console.error("updateBlog error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Quick Status Change (Publish Now, Revert to Draft, Schedule)
const updateBlogStatus = async (req, res) => {
    try {
        const { id, status, scheduledAt } = req.body;
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid blog ID" });
        }
        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status value" });
        }

        const blog = await blogModel.findById(id);
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        const now = new Date();
        const updates = { status, lastModifiedAt: now };

        if (status === "published") {
            if (!blog.paragraph || !blog.paragraph.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Add article content before publishing this post."
                });
            }
            updates.scheduledAt = null;
            updates.publishedAt = now;
            updates.date = formatDisplayDate(now);
            if (!blog.slug) {
                updates.slug = await ensureUniqueSlug(blog.title, blog.title, blog._id);
            }
        } else if (status === "scheduled") {
            if (!blog.paragraph || !blog.paragraph.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Add article content before scheduling this post."
                });
            }
            const parsedSchedule = new Date(scheduledAt);
            if (!scheduledAt || Number.isNaN(parsedSchedule.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid future schedule date and time."
                });
            }
            if (parsedSchedule <= now) {
                return res.status(400).json({
                    success: false,
                    message: "Schedule date and time must be in the future."
                });
            }
            updates.scheduledAt = parsedSchedule;
            updates.publishedAt = null;
            updates.date = formatDisplayDate(parsedSchedule);
        } else {
            updates.scheduledAt = null;
        }

        const updatedBlog = await blogModel.findByIdAndUpdate(id, { $set: updates }, { new: true });

        res.json({
            success: true,
            message:
                status === "published"
                    ? "Post published live!"
                    : status === "scheduled"
                    ? "Post scheduled successfully!"
                    : "Post moved to drafts.",
            blog: updatedBlog
        });
    } catch (error) {
        console.error("updateBlogStatus error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Dynamic XML Sitemap for published, indexable blog & news entries
const getBlogSitemap = async (req, res) => {
    try {
        await promoteDueScheduledBlogs();

        const baseUrl = (process.env.SITE_URL || "https://ecogreengarden.in").replace(/\/$/, "");
        const blogs = await blogModel
            .find({
                $or: [{ status: "published" }, { status: { $exists: false } }],
                robots: { $not: /noindex/i }
            })
            .select("slug _id updatedAt lastModifiedAt publishedAt postType")
            .sort({ publishedAt: -1, createdAt: -1 })
            .lean();

        const escapeXml = (str = "") =>
            String(str)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&apos;");

        const urls = blogs
            .map((b) => {
                const loc = `${baseUrl}/blog/${escapeXml(b.slug || b._id)}`;
                const lastmodDate = new Date(b.lastModifiedAt || b.updatedAt || b.publishedAt || Date.now());
                const lastmod = lastmodDate.toISOString().split("T")[0];
                const priority = b.postType === "news" ? "0.8" : "0.75";
                return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
            })
            .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${baseUrl}/blogs</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>\n${urls}\n</urlset>`;

        res.header("Content-Type", "application/xml");
        res.send(xml);
    } catch (error) {
        console.error("getBlogSitemap error:", error);
        res.status(500).send("Unable to generate sitemap");
    }
};

export {
    addBlog,
    listBlogs,
    adminListBlogs,
    removeBlog,
    singleBlog,
    updateBlog,
    updateBlogStatus,
    getBlogSitemap
};
