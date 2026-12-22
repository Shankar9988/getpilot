'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { blogsApi } from '@/lib/api/blogs';
import { adminApi } from '@/lib/api/admin';
import { Blog, BlogCategory } from '@/types/api';
import { useToast } from '@/context/ToastContext';
import { Plus, ExternalLink } from 'lucide-react';

const emptyArticle = {
  title: '',
  category_id: 0,
  excerpt: '',
  content: '',
  featured_image: '',
};

export default function AdminBlogPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { success, error } = useToast();

  const [formData, setFormData] = useState(emptyArticle);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [blogRes, catRes] = await Promise.all([
        blogsApi.getAll({ page: 1 }),
        blogsApi.getCategories(),
      ]);
      if (blogRes.data) setBlogs(blogRes.data);
      if (catRes.data) {
        setCategories(catRes.data);
      }
    } catch {
      error('Could not load blog posts or categories.');
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleCreateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const { category_id, title, excerpt, content, featured_image } = formData;
    if (!category_id || !title.trim() || !excerpt.trim() || !content.trim()) {
      error('Enter a title, category, excerpt and article content.');
      return;
    }

    setSubmitting(true);
    try {
      await adminApi.createBlog({
        category_id,
        title: title.trim(),
        excerpt: excerpt.trim(),
        content: content.trim(),
        featured_image: featured_image.trim() || undefined,
        is_published: true,
      });
      setShowCreateModal(false);
      setFormData(emptyArticle);
      success('Blog article published.');
      await fetchData();
    } catch (reason) {
      error(reason instanceof Error ? reason.message : 'Could not publish the article.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Real Estate Blog & Articles CMS
          </h1>
          <p className="text-xs text-slate-500">
            Publish educational home buyer guides, RERA insights, and micro-market reports.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#c026d3] hover:opacity-95 text-white text-xs font-bold shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Article</span>
        </button>
      </div>

      {/* Blogs List */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading articles...</div>
      ) : blogs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blogs.map((b) => (
            <div key={b.id} className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <img
                  src={b.featured_image}
                  alt={b.title}
                  className="w-full h-40 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <span className="text-[10px] font-bold text-[#9333ea] uppercase">
                    {b.category?.name || 'Market Guide'}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{b.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{b.excerpt}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">{b.read_time}</span>
                <Link
                  href={`/blog/${b.slug}`}
                  className="text-[#9333ea] hover:underline flex items-center gap-1 font-bold"
                >
                  <span>View Public Post</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500">
          No blog posts published yet.
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900">Publish New Real Estate Article</h3>
              <button
                disabled={submitting}
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBlog} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Navigating Real Estate Appreciation in 2026"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 outline-none focus:border-[#9333ea]"
                />
              </div>

              <div className="grid gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none bg-white"
                  >
                    <option value={0} disabled>Select a category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Excerpt *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Brief summary for cards and search snippets..."
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Article content *</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Write complete article content..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Featured Image URL</label>
                <input
                  type="url"
                  value={formData.featured_image}
                  onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={submitting}
                onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#c026d3] hover:opacity-95 text-white text-xs font-bold transition-all disabled:opacity-50"
                >
                  {submitting ? 'Publishing...' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
