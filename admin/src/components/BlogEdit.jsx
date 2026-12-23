import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';
import BlogEditorForm from './BlogEditorForm';

const BlogEdit = ({ currentBlog, onUpdateBlog, onCancel, token }) => {
  const { blogId } = useParams();
  const navigate = useNavigate();
  const [loadedBlog, setLoadedBlog] = useState(currentBlog || null);
  const [loading, setLoading] = useState(!currentBlog && Boolean(blogId));

  useEffect(() => {
    if (currentBlog) {
      setLoadedBlog(currentBlog);
      setLoading(false);
      return;
    }

    if (!blogId) return;

    const fetchSingle = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${backendUrl}/api/blog/single/${blogId}`, {
          headers: token ? { token } : undefined,
        });
        if (response.data.success && response.data.blog) {
          setLoadedBlog(response.data.blog);
        } else {
          toast.error(response.data.message || 'Blog entry not found.');
        }
      } catch (error) {
        console.error('Failed to fetch blog:', error);
        toast.error(error.response?.data?.message || 'Unable to load blog entry.');
      } finally {
        setLoading(false);
      }
    };

    fetchSingle();
  }, [currentBlog, blogId, token]);

  if (loading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#434843]">
        <span className="w-6 h-6 border-2 border-[#4a6549]/30 border-t-[#4a6549] rounded-full animate-spin" />
        <p className="text-xs font-semibold uppercase tracking-wider">Loading post editor...</p>
      </div>
    );
  }

  if (!loadedBlog) {
    return (
      <div className="py-16 text-center space-y-3">
        <p className="text-sm text-[#434843]">Unable to locate this blog entry.</p>
        <button
          type="button"
          onClick={() => (onCancel ? onCancel() : navigate('/blogs'))}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#4a6549] rounded-xl"
        >
          Back to News & Blogs
        </button>
      </div>
    );
  }

  return (
    <BlogEditorForm
      mode="edit"
      initialBlog={loadedBlog}
      token={token}
      onSaved={onUpdateBlog || (() => navigate('/blogs'))}
      onCancel={onCancel || (() => navigate('/blogs'))}
    />
  );
};

export default BlogEdit;
