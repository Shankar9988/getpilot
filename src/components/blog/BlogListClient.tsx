'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import type { Blog, BlogCategory } from '@/types/api';

interface BlogListClientProps {
  initialBlogs: Blog[];
  categories: BlogCategory[];
  initialCategory?: string;
}

const fallbackImage = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80';

function articleDate(article: Blog) {
  const date = new Date(article.published_at || article.created_at);
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
    : '';
}

function FeatureCard({ article, primary = false }: { article: Blog; primary?: boolean }) {
  return (
    <Link
      href={`/blog/${encodeURIComponent(article.slug)}/`}
      className={`group relative isolate flex items-end overflow-hidden rounded-2xl bg-slate-900 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-700 ${primary ? 'min-h-[21rem] p-6 sm:p-8 lg:min-h-full' : 'min-h-52 p-5'}`}
    >
      <img
        src={article.featured_image || fallbackImage}
        alt=""
        loading={primary ? 'eager' : 'lazy'}
        className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-slate-950 via-slate-950/55 to-slate-950/10" />
      <div className="space-y-2">
        {article.category && <span className="inline-block rounded-full bg-purple-800 px-3 py-1 text-xs font-semibold">{article.category.name}</span>}
        <h2 className={primary ? 'max-w-xl text-2xl font-extrabold leading-tight sm:text-4xl' : 'text-base font-bold leading-snug'}>
          {article.title}
        </h2>
        {primary && <p className="text-xs font-medium text-white/90">{[article.author_name, articleDate(article)].filter(Boolean).join(' · ')}</p>}
      </div>
    </Link>
  );
}

export default function BlogListClient({ initialBlogs, categories, initialCategory = '' }: BlogListClientProps) {
  const [legacyBlogs, setLegacyBlogs] = useState<Blog[]>([]);
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('getplot_admin_blogs') || '[]');
      if (Array.isArray(saved)) setLegacyBlogs(saved.filter((article) => article?.slug && typeof article.title === 'string'));
    } catch {
      // Older browsers may block access to local storage.
    }
  }, []);

  const publishedSlugs = new Set(initialBlogs.map(({ slug }) => slug));
  const articles = [...initialBlogs, ...legacyBlogs.filter(({ slug }) => !publishedSlugs.has(slug))];
  const query = search.trim().toLowerCase();
  const visibleArticles = articles.filter((article) => {
    const matchesCategory = !category || article.category?.slug === category;
    return matchesCategory && `${article.title} ${article.excerpt || ''}`.toLowerCase().includes(query);
  });
  const [lead, ...highlights] = articles.slice(0, 5);

  return (
    <div className="space-y-10 pb-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Shreeji Plot Blog</h1>
        <a href="#browse-articles" className="inline-flex items-center gap-2 text-sm font-semibold text-purple-800 hover:underline">
          Browse articles <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </header>

      {lead && (
        <section aria-label="Featured articles" className={highlights.length ? 'grid gap-4 lg:grid-cols-[1.2fr_1fr]' : ''}>
          <FeatureCard article={lead} primary />
          {highlights.length > 0 && (
            <div className={`grid gap-4 ${highlights.length === 4 ? 'sm:grid-cols-2' : ''}`}>
              {highlights.map((article) => <FeatureCard key={article.slug} article={article} />)}
            </div>
          )}
        </section>
      )}

      <section id="browse-articles" className="scroll-mt-32 space-y-5" aria-labelledby="article-heading">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="article-heading" className="text-2xl font-extrabold text-slate-950">{query || category ? 'Matching articles' : 'Latest articles'}</h2>
          <label className="flex w-full max-w-sm items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-purple-600">
            <Search className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
            <span className="sr-only">Search articles</span>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search articles" className="w-full bg-transparent text-sm text-slate-900 outline-none" />
          </label>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <aside aria-label="Article categories" className="self-start rounded-2xl border border-slate-200 bg-white p-4 lg:order-2">
            <h3 className="mb-3 text-sm font-bold text-slate-950">Categories</h3>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              {[{ slug: '', name: 'All articles' }, ...categories].map(({ slug, name }) => (
                <button
                  key={slug}
                  type="button"
                  aria-pressed={category === slug}
                  onClick={() => setCategory(slug)}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 aria-pressed:bg-purple-50 aria-pressed:font-bold aria-pressed:text-purple-900"
                >
                  {name}
                </button>
              ))}
            </div>
          </aside>
          <div className="grid content-start gap-3 sm:grid-cols-2 lg:order-1">
            {visibleArticles.map((article) => (
              <Link
                key={article.slug}
                href={`/blog/${encodeURIComponent(article.slug)}/`}
                className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3 hover:border-purple-300 focus-visible:outline-2 focus-visible:outline-purple-700"
              >
                <img src={article.featured_image || fallbackImage} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 space-y-1">
                  <h3 className="line-clamp-3 text-sm font-bold leading-snug text-slate-950 group-hover:text-purple-800">{article.title}</h3>
                  <p className="text-xs text-slate-600">{articleDate(article)}</p>
                </div>
              </Link>
            ))}
            {!visibleArticles.length && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:col-span-2">
                <p className="text-sm text-slate-700">{query || category ? 'No articles match your filters.' : 'No articles available.'}</p>
                {(query || category) && (
                  <button type="button" onClick={() => { setSearch(''); setCategory(''); }} className="mt-3 text-sm font-semibold text-purple-800 underline">
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
