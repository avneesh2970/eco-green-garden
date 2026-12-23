import React from 'react';
import BlogEditorForm from './BlogEditorForm';

const BlogAdd = ({ onCancel, onBlogAdded, token }) => {
  return (
    <BlogEditorForm
      mode="add"
      token={token}
      onSaved={onBlogAdded}
      onCancel={onCancel}
    />
  );
};

export default BlogAdd;
