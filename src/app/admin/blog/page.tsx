'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { blogsApi } from '@/lib/api/blogs';
import { Blog } from '@/types/api';
import { useToast } from '@/context/ToastContext';
import { Plus, ExternalLink } from 'lucide-react';

export default function AdminBlogPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const { error } = useToast();


  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await blogsApi.getAll({ page: 1 });
      setBlogs(data || []);
    } catch {
      error('Could not load blog posts or categories.');
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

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

        <Link
          href="/admin/blog/new/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#c026d3] hover:opacity-95 text-white text-xs font-bold shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Article</span>
        </Link>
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

    </div>
  );
}
