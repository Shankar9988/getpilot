'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Bold, Eye, Heading2, ImagePlus, Italic, List, ListOrdered, Quote, Send } from 'lucide-react';
import ArticleBody from '@/components/blog/ArticleBody';
import { adminApi } from '@/lib/api/admin';
import { blogsApi } from '@/lib/api/blogs';
import { mediaApi } from '@/lib/api/media';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import type { BlogCategory } from '@/types/api';

const emptyArticle = { title: '', content: '', excerpt: '', category: '', image: '', seoTitle: '', seoDescription: '' };
const panel = 'rounded-xl border border-slate-200 bg-white';
const field = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:outline-none';
const secondary = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50';

function ArticleEditorRoute() {
  const slug = useSearchParams().get('edit') || '';
  return <ArticleEditor key={slug} slug={slug} />;
}

export default function NewArticlePage() {
  return (
    <Suspense fallback={<p role="status">Loading editor…</p>}>
      <ArticleEditorRoute />
    </Suspense>
  );
}

function ArticleEditor({ slug }: { slug: string }) {
  const { user } = useAuth();
  const { success, error } = useToast();
  const router = useRouter();
  const editor = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState(emptyArticle);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [categoryError, setCategoryError] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [articleStatus, setArticleStatus] = useState(slug ? 'loading' : 'ready');
  const draftKey = `shreeji-blog-draft:${user?.id ?? ''}${slug ? `:${slug}` : ''}`;
  const wordCount = draft.content.trim().split(/\s+/).filter(Boolean).length;

  useEffect(() => {
    let active = true;
    blogsApi.getCategories()
      .then(({ data }) => { if (active) setCategories(data || []); })
      .catch(() => { if (active) setCategoryError(true); })
      .finally(() => { if (active) setLoadingCategories(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(draftKey);
      const value = stored ? JSON.parse(stored) : null;
      const fields = Object.keys(emptyArticle) as (keyof typeof emptyArticle)[];
      if (value && fields.every((name) => typeof value[name] === 'string')) {
        setDraft(Object.fromEntries(fields.map((name) => [name, value[name]])) as typeof emptyArticle);
        setSaved(true);
        setArticleStatus('ready');
        return;
      }
    } catch {
      // Storage can be unavailable in private browsing.
    }
    if (!slug) return;

    let active = true;
    blogsApi.getBySlug(encodeURIComponent(slug))
      .then(({ data }) => {
        if (!active) return;
        const article = data?.blog;
        if (!article) {
          setArticleStatus('error');
          return;
        }
        setDraft({
          title: article.title,
          content: article.content || '',
          excerpt: article.excerpt || '',
          category: article.category ? String(article.category.id) : '',
          image: article.featured_image || '',
          seoTitle: article.seo_title || '',
          seoDescription: article.seo_description || '',
        });
        setArticleStatus('ready');
      })
      .catch(() => { if (active) setArticleStatus('error'); });
    return () => { active = false; };
  }, [draftKey, slug]);

  function update(name: keyof typeof emptyArticle, value: string) {
    setDraft((previous) => ({ ...previous, [name]: value }));
    setSaved(false);
  }

  function saveDraft() {
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft));
      setSaved(true);
      success('Draft saved in this browser.');
    } catch {
      error('This browser could not save the draft.');
    }
  }

  function wrapSelection(marker: string) {
    const input = editor.current;
    if (!input) return;
    const { selectionStart: start, selectionEnd: end } = input;
    update('content', draft.content.slice(0, start) + marker + draft.content.slice(start, end) + marker + draft.content.slice(end));
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + marker.length, end + marker.length);
    });
  }

  function addBlock(marker: string) {
    const input = editor.current;
    if (!input) return;
    const { selectionStart: start, selectionEnd: end } = input;
    const before = draft.content.slice(0, start);
    const after = draft.content.slice(end);
    const selection = draft.content.slice(start, end);
    const formatted = marker === '- ' || marker === '1. '
      ? selection.split(/\r?\n/).map((line, index) => (marker === '- ' ? marker : `${index + 1}. `) + line).join('\n')
      : marker + selection;
    const inserted = (before.trimEnd() ? '\n\n' : '') + formatted;
    const remainder = after.trimStart() ? '\n\n' + after.trimStart() : '';
    const leading = before.trimEnd();
    update('content', leading + inserted + remainder);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(leading.length + inserted.length, leading.length + inserted.length);
    });
  }

  async function uploadCover(file?: File) {
    if (!file || uploading || publishing) return;
    setUploading(true);
    try {
      update('image', await mediaApi.uploadSingle(file));
    } catch (reason) {
      error(reason instanceof Error ? reason.message : 'Could not upload the cover image.');
    } finally {
      setUploading(false);
    }
  }

  async function publish(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (publishing || uploading) return;
    if (slug) {
      saveDraft();
      return;
    }
    if (!draft.title.trim() || !draft.content.trim() || !draft.excerpt.trim() || !categories.some(({ id }) => String(id) === draft.category)) {
      error('Enter a title, article, excerpt and category.');
      return;
    }

    setPublishing(true);
    try {
      await adminApi.createBlog({
        title: draft.title.trim(),
        content: draft.content.trim(),
        excerpt: draft.excerpt.trim(),
        category_id: Number(draft.category),
        featured_image: draft.image.trim() || undefined,
        seo_title: draft.seoTitle.trim() || undefined,
        seo_description: draft.seoDescription.trim() || undefined,
        is_published: true,
      });
    } catch (reason) {
      error(reason instanceof Error ? reason.message : 'Could not publish the article.');
      setPublishing(false);
      return;
    }

    try { localStorage.removeItem(draftKey); } catch { /* Publishing already succeeded. */ }
    success('Blog article published.');
    router.replace('/admin/blog/');
  }

  return (
    <div className="space-y-5 pb-8">
      <Link href="/admin/blog/" className="inline-flex items-center gap-2 text-sm font-semibold text-purple-800 hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> All articles
      </Link>
      <h1 className="text-3xl font-black tracking-tight text-slate-950">{slug ? 'Edit Article Draft' : 'New Article'}</h1>

      {articleStatus === 'loading' && <p role="status">Loading article…</p>}
      {articleStatus === 'error' && <p role="alert">Could not load this article. Refresh to retry.</p>}
      {articleStatus === 'ready' && <form onSubmit={publish} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0 space-y-5">
          <label className="block">
            <span className="sr-only">Article title</span>
            <input required value={draft.title} onChange={(event) => update('title', event.target.value)} placeholder="Add article title" className={`${field} py-3 text-xl font-semibold`} />
          </label>

          <section className={`${panel} overflow-hidden`} aria-label="Article editor">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Article formatting">
                <button type="button" aria-label="Bold" title="Bold" onClick={() => wrapSelection('**')} disabled={preview} className={secondary}><Bold size={16} aria-hidden="true" /></button>
                <button type="button" aria-label="Italic" title="Italic" onClick={() => wrapSelection('*')} disabled={preview} className={secondary}><Italic size={16} aria-hidden="true" /></button>
                <button type="button" aria-label="Bulleted list" title="Bulleted list" onClick={() => addBlock('- ')} disabled={preview} className={secondary}><List size={16} aria-hidden="true" /></button>
                <button type="button" aria-label="Numbered list" title="Numbered list" onClick={() => addBlock('1. ')} disabled={preview} className={secondary}><ListOrdered size={16} aria-hidden="true" /></button>
                <button type="button" onClick={() => addBlock('## ')} disabled={preview} className={secondary}><Heading2 size={16} aria-hidden="true" /> Heading</button>
                <button type="button" onClick={() => addBlock('> ')} disabled={preview} className={secondary}><Quote size={16} aria-hidden="true" /> Quote</button>
              </div>
              <button type="button" onClick={() => setPreview(!preview)} aria-pressed={preview} className={secondary}>
                <Eye size={16} aria-hidden="true" /> {preview ? 'Back to editor' : 'Preview'}
              </button>
            </div>
            {preview && (
              <div className="min-h-80 space-y-4 p-5 sm:p-7">
                <h2 className="text-2xl font-bold text-slate-950">{draft.title || 'Untitled article'}</h2>
                {draft.content.trim() ? <ArticleBody content={draft.content} /> : <p className="text-sm text-slate-500">Your article preview will appear here.</p>}
              </div>
            )}
            <textarea
              ref={editor}
              aria-label="Article content"
              hidden={preview}
              value={draft.content}
              onChange={(event) => update('content', event.target.value)}
              placeholder="Write your article…"
              className="min-h-80 w-full resize-y px-5 py-4 text-base leading-7 text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-600"
            />
            <p className="border-t border-slate-200 px-4 py-2 text-xs text-slate-600">{wordCount} words</p>
          </section>

          <section className={`${panel} space-y-4 p-5`}>
            <h2 className="font-bold text-slate-950">Summary and search details</h2>
            <label className="block space-y-1 text-sm font-semibold">Excerpt<textarea required rows={3} value={draft.excerpt} onChange={(event) => update('excerpt', event.target.value)} className={field} /></label>
            <label className="block space-y-1 text-sm font-semibold">SEO title<input value={draft.seoTitle} onChange={(event) => update('seoTitle', event.target.value)} className={field} /></label>
            <label className="block space-y-1 text-sm font-semibold">SEO description<textarea rows={2} value={draft.seoDescription} onChange={(event) => update('seoDescription', event.target.value)} className={field} /></label>
          </section>
        </div>

        <aside className="space-y-4">
          <section className={`${panel} space-y-4 p-4`}>
            <h2 className="font-bold text-slate-950">{slug ? 'Draft' : 'Publish'}</h2>
            <p className="text-sm text-slate-600" role="status">{saved ? 'Draft saved in this browser.' : slug ? 'Save your revision in this browser.' : 'Publish when the article is ready.'}</p>
            <button type="button" disabled={publishing || uploading} onClick={saveDraft} className={secondary}>Save Draft</button>
            {!slug && <button type="submit" disabled={publishing || uploading || loadingCategories || categories.length === 0} className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-700 px-3 py-2.5 text-sm font-bold text-white hover:bg-purple-800 disabled:opacity-50">
              <Send size={16} aria-hidden="true" /> {publishing ? 'Publishing…' : 'Publish Article'}
            </button>}
          </section>
          <section className={`${panel} space-y-3 p-4`}>
            <label htmlFor="article-category" className="block font-bold text-slate-950">Category</label>
            <select id="article-category" required value={draft.category} onChange={(event) => update('category', event.target.value)} className={field}>
              <option value="">{loadingCategories ? 'Loading categories…' : 'Select a category'}</option>
              {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
            {categoryError && <p role="alert" className="text-xs text-rose-700">Could not load categories. Save your draft and refresh to retry.</p>}
          </section>
          <section className={`${panel} space-y-3 p-4`}>
            <h2 className="font-bold text-slate-950">Cover image</h2>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-purple-300 px-3 py-2 text-sm font-semibold text-purple-800 focus-within:ring-2 focus-within:ring-purple-600">
              <ImagePlus size={17} aria-hidden="true" /> {uploading ? 'Uploading…' : 'Upload image'}
              <input type="file" accept="image/*" className="sr-only" disabled={uploading || publishing} onChange={(event) => {
                void uploadCover(event.target.files?.[0]);
                event.target.value = '';
              }} />
            </label>
            <label className="block space-y-1 text-sm">Image URL<input type="url" value={draft.image} disabled={uploading} onChange={(event) => update('image', event.target.value)} className={field} /></label>
          </section>
        </aside>
      </form>}
    </div>
  );
}
