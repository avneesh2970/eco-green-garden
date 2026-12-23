import mongoose from "mongoose";

const faqSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            trim: true,
            default: ""
        },
        answer: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { _id: false }
);

const blogSchema = new mongoose.Schema(
    {
        // Editorial classification
        postType: {
            type: String,
            enum: ["blog", "news"],
            default: "blog"
        },
        category: {
            type: String,
            default: "General",
            trim: true
        },
        tags: {
            type: [String],
            default: []
        },
        featured: {
            type: Boolean,
            default: false
        },

        // Core content
        title: {
            type: String,
            required: true,
            trim: true
        },
        slug: {
            type: String,
            trim: true,
            lowercase: true
        },
        summary: {
            type: String,
            default: "",
            trim: true
        },
        paragraph: {
            type: String,
            default: ""
        },
        date: {
            type: String,
            default: ""
        },
        author: {
            type: String,
            default: "Eco Green Garden Team",
            trim: true
        },
        authorRole: {
            type: String,
            default: "",
            trim: true
        },
        authorBio: {
            type: String,
            default: "",
            trim: true
        },
        readTime: {
            type: String,
            default: "1 min read",
            trim: true
        },
        wordCount: {
            type: Number,
            default: 0
        },

        // Media & Image SEO
        image: {
            type: String,
            default: ""
        },
        imageAlt: {
            type: String,
            default: "",
            trim: true
        },
        imageCaption: {
            type: String,
            default: "",
            trim: true
        },

        // FAQ Schema (for FAQPage JSON-LD rich snippets)
        faqs: {
            type: [faqSchema],
            default: []
        },

        // Complete SEO Metadata
        seoTitle: {
            type: String,
            default: "",
            trim: true
        },
        metaDescription: {
            type: String,
            default: "",
            trim: true
        },
        focusKeyword: {
            type: String,
            default: "",
            trim: true
        },
        metaKeywords: {
            type: [String],
            default: []
        },
        canonicalUrl: {
            type: String,
            default: "",
            trim: true
        },
        robots: {
            type: String,
            enum: [
                "index, follow",
                "noindex, follow",
                "index, nofollow",
                "noindex, nofollow"
            ],
            default: "index, follow"
        },
        schemaType: {
            type: String,
            enum: ["BlogPosting", "Article", "NewsArticle", "HowTo"],
            default: "BlogPosting"
        },

        // Social / Open Graph / Twitter Card Metadata
        ogTitle: {
            type: String,
            default: "",
            trim: true
        },
        ogDescription: {
            type: String,
            default: "",
            trim: true
        },
        ogImage: {
            type: String,
            default: ""
        },
        twitterCard: {
            type: String,
            enum: ["summary_large_image", "summary"],
            default: "summary_large_image"
        },
        twitterTitle: {
            type: String,
            default: "",
            trim: true
        },
        twitterDescription: {
            type: String,
            default: "",
            trim: true
        },

        // Publishing workflow (Draft / Schedule / Publish)
        status: {
            type: String,
            enum: ["draft", "scheduled", "published"],
            default: "published"
        },
        scheduledAt: {
            type: Date,
            default: null
        },
        publishedAt: {
            type: Date,
            default: null
        },
        lastModifiedAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

// Indexes for fast filtering, scheduling promotion, and unique SEO slugs
blogSchema.index({ slug: 1 }, { unique: true, sparse: true });
blogSchema.index({ status: 1, scheduledAt: 1, publishedAt: -1 });
blogSchema.index({ postType: 1, status: 1 });

const blogModel = mongoose.models.blog || mongoose.model("blog", blogSchema);

export default blogModel;
