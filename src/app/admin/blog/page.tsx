'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Pencil, Plus } from 'lucide-react';
import { blogsApi } from '@/lib/api/blogs';
import type { Blog } from '@/types/api';

function publishedDate(article: Blog) {
  const date = new Date(article.published_at || article.created_at);
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
    : '—';
}

export default function AdminBlogPage() {
  const [articles, setArticles] = useState<Blog[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    blogsApi.getAll({ page })
      .then(({ data, meta }) => {
        if (!active) return;
        setArticles(data || []);
        setLastPage(meta?.last_page || 1);
        setStatus('ready');
      })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [page, retry]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-black tracking-tight text-slate-950">Blog Articles</h1>
        <Link href="/admin/blog/new/" className="inline-flex items-center gap-2 rounded-lg bg-[#123776] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-900">
          <Plus size={16} aria-hidden="true" /> New Article
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        {status === 'loading' ? (
          <p className="p-6 text-sm text-slate-600" role="status">Loading articles…</p>
        ) : status === 'error' ? (
          <div className="space-y-2 p-6">
            <p role="alert" className="text-sm text-rose-700">Could not load articles.</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)} className="text-sm font-semibold text-blue-800 underline">Try again</button>
          </div>
        ) : articles.length === 0 ? (
          <p className="p-6 text-sm text-slate-600">No published articles yet.</p>
        ) : (
          <table className="w-full min-w-[34rem] text-left text-sm">
            <caption className="sr-only">Published blog articles</caption>
            <thead className="border-b border-slate-200 bg-blue-50 text-xs text-slate-700">
              <tr>
                <th scope="col" className="p-4">Title</th>
                <th scope="col" className="p-4">Category</th>
                <th scope="col" className="p-4">Published</th>
                <th scope="col" className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {articles.map((article) => (
                <tr key={article.id} className="hover:bg-slate-50">
                  <th scope="row" className="max-w-sm p-4 font-semibold text-slate-950">{article.title}</th>
                  <td className="p-4 text-slate-700">{article.category?.name || '—'}</td>
                  <td className="whitespace-nowrap p-4 text-slate-600">{publishedDate(article)}</td>
                  <td className="p-4">
                    <div className="flex flex-wrap items-center gap-3">
                    <Link href={`/admin/blog/new/?edit=${encodeURIComponent(article.slug)}`} className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-blue-800 hover:underline">
                      Edit draft <Pencil size={14} aria-hidden="true" />
                    </Link>
                    <Link href={`/blog/${encodeURIComponent(article.slug)}/`} className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-blue-800 hover:underline" aria-label={`View ${article.title}`}>
                      View post <ExternalLink size={14} aria-hidden="true" />
                    </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {status === 'ready' && lastPage > 1 && (
        <nav aria-label="Article pages" className="flex items-center justify-end gap-4 text-sm text-slate-700">
          <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="font-semibold text-blue-800 disabled:opacity-40">Previous</button>
          <span>Page {page} of {lastPage}</span>
          <button type="button" disabled={page >= lastPage} onClick={() => setPage((value) => value + 1)} className="font-semibold text-blue-800 disabled:opacity-40">Next</button>
        </nav>
      )}
    </div>
  );
}
