import express from 'express';
import {
    addBlog,
    listBlogs,
    adminListBlogs,
    removeBlog,
    singleBlog,
    updateBlog,
    updateBlogStatus,
    getBlogSitemap
} from '../controllers/blogController.js';
import upload from '../middleware/multer.js';
import adminAuth from '../middleware/adminAuth.js';

const blogRouter = express.Router();

const blogUpload = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'ogImageFile', maxCount: 1 }
]);

// Admin endpoints
blogRouter.post('/addblog', adminAuth, blogUpload, addBlog);
blogRouter.post('/editblog', adminAuth, blogUpload, updateBlog);
blogRouter.post('/status', adminAuth, updateBlogStatus);
blogRouter.post('/remove', adminAuth, removeBlog);
blogRouter.get('/admin/list', adminAuth, adminListBlogs);

// Public endpoints
blogRouter.get('/list', listBlogs);
blogRouter.get('/sitemap', getBlogSitemap);
blogRouter.get('/single/:id', singleBlog);

export default blogRouter;
