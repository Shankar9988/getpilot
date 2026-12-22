import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Clock3 } from 'lucide-react';
import { blogsApi } from '@/lib/api/blogs';
import { ApiError } from '@/lib/api/client';
import type { Blog } from '@/types/api';

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

const fallbackImage = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';
const card = 'rounded-2xl border border-slate-200 bg-white';

const getArticle = cache(async (slug: string) => {
  try {
    const { data } = await blogsApi.getBySlug(encodeURIComponent(slug));
    if (data?.blog) return data;
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 404) throw error;
  }
  notFound();
});

function articleLink(article: Blog) {
  return `/blog/${encodeURIComponent(article.slug)}/`;
}

function articleDate(article: Blog) {
  const date = new Date(article.published_at || article.created_at);
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
    : '';
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { blog } = await getArticle(slug);
  return {
    title: `${blog.seo_title || blog.title} | Shreeji Plot Blog`,
    description: blog.seo_description || blog.excerpt,
    alternates: { canonical: articleLink(blog) },
    openGraph: {
      type: 'article',
      title: blog.title,
      description: blog.excerpt,
      images: blog.featured_image ? [{ url: blog.featured_image }] : [],
    },
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const [{ blog, related_blogs }, latest, categories] = await Promise.all([
    getArticle(slug),
    blogsApi.getAll({ page: 1 }).then(({ data }) => data || []).catch(() => []),
    blogsApi.getCategories().then(({ data }) => data || []).catch(() => []),
  ]);
  const date = articleDate(blog);
  const author = blog.author_name?.replace(/\bGetPlot\b/g, 'Shreeji Plot') || 'Shreeji Plot Editorial Desk';
  const recent = latest.filter((article) => article.slug !== blog.slug).slice(0, 4);
  const related = related_blogs?.filter((article) => article.slug !== blog.slug) || [];
  const recommendations = (related.length ? related : recent).slice(0, 4);
  const position = latest.findIndex((article) => article.slug === blog.slug);
  const older = position >= 0 ? latest[position + 1] : undefined;
  const newer = position > 0 ? latest[position - 1] : undefined;
  const blocks = (blog.content || blog.excerpt || '').split(/\r?\n\s*\r?\n/).filter((block) => block.trim());

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/blog/" className="inline-flex items-center gap-2 text-sm font-semibold text-purple-800 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to all articles
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 space-y-6">
          <article className={`${card} p-5 sm:p-8 lg:p-10`}>
            <header className="space-y-4">
              {blog.category && (
                <Link href={`/blog/?category=${encodeURIComponent(blog.category.slug)}#browse-articles`} className="inline-block rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-900">
                  {blog.category.name}
                </Link>
              )}
              <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">{blog.title}</h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                <span className="font-semibold text-slate-900">{author}</span>
                {date && <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden="true" />{date}</span>}
                {blog.read_time && <span className="inline-flex items-center gap-1.5"><Clock3 className="size-4" aria-hidden="true" />{blog.read_time}</span>}
              </div>
            </header>
            <img src={blog.featured_image || fallbackImage} alt="" fetchPriority="high" className="mt-7 aspect-[16/10] w-full rounded-xl bg-slate-100 object-cover" />

            <div className="mt-8 space-y-5 break-words text-base leading-8 text-slate-700 sm:text-[1.075rem]">
              {blocks.map((block, index) => {
                if (/^#{1,3}\s/.test(block)) {
                  return <h2 key={index} className="pt-2 text-xl font-bold leading-snug text-slate-950 sm:text-2xl">{block.replace(/^#{1,3}\s+/, '')}</h2>;
                }
                if (block.startsWith('> ')) {
                  return <blockquote key={index} className="rounded-r-xl border-l-4 border-purple-600 bg-purple-50 px-5 py-4 italic text-purple-950">{block.replace(/^>\s?/gm, '')}</blockquote>;
                }
                return <p className="whitespace-pre-line" key={index}>{block}</p>;
              })}
            </div>
          </article>

          <section aria-label="Article author" className={`${card} flex items-center gap-4 p-6`}>
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-purple-100 text-lg font-bold text-purple-900">{author.charAt(0)}</span>
            <div>
              <p className="text-xs font-semibold text-slate-600">Written by</p>
              <p className="font-bold text-slate-950">{author}</p>
            </div>
          </section>

          {(older || newer) && (
            <nav aria-label="More articles" className="grid gap-3 sm:grid-cols-2">
              {[{ article: older, label: 'Older article' }, { article: newer, label: 'Newer article' }].map(({ article, label }) => article && (
                <Link key={label} href={articleLink(article)} className={`${card} group flex items-center justify-between gap-3 p-5 hover:border-purple-300`}>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-purple-800">{label}</p>
                    <p className="text-sm font-bold text-slate-950">{article.title}</p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-purple-800" aria-hidden="true" />
                </Link>
              ))}
            </nav>
          )}
        </div>

        <aside className="space-y-5">
          {categories.length > 0 && (
            <section className={`${card} p-5`}>
              <h2 className="text-lg font-bold text-slate-950">Categories</h2>
              <ul className="mt-3 space-y-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link href={`/blog/?category=${encodeURIComponent(category.slug)}#browse-articles`} className="flex items-center justify-between gap-2 rounded-lg bg-purple-50 px-3 py-2.5 text-sm font-semibold text-purple-900 hover:bg-purple-100">
                      {category.name}<ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {recent.length > 0 && (
            <section className={`${card} p-5`}>
              <h2 className="text-lg font-bold text-slate-950">Recent articles</h2>
              <ul className="mt-4 space-y-4">
                {recent.map((article) => (
                  <li key={article.slug}>
                    <Link href={articleLink(article)} className="group flex items-center gap-3">
                      <img src={article.featured_image || fallbackImage} alt="" loading="lazy" className="h-14 w-16 shrink-0 rounded-lg object-cover" />
                      <span className="line-clamp-3 text-sm font-semibold leading-snug text-slate-900 group-hover:text-purple-800">{article.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      {recommendations.length > 0 && (
        <section aria-labelledby="related-articles">
          <h2 id="related-articles" className="mb-4 text-2xl font-black text-slate-950">Related articles</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.map((article) => (
              <Link key={article.slug} href={articleLink(article)} className={`${card} group overflow-hidden hover:border-purple-300`}>
                <img src={article.featured_image || fallbackImage} alt="" loading="lazy" className="aspect-16/10 w-full object-cover" />
                <div className="space-y-2 p-4">
                  {article.category && <p className="text-xs font-semibold text-purple-800">{article.category.name}</p>}
                  <h3 className="text-sm font-bold text-slate-950 group-hover:text-purple-800">{article.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
