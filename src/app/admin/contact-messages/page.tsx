'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface ContactMessage {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export default function AdminContactMessagesPage() {
  const { token } = useAuth();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setStatus('loading');
    fetch(`/api/contact-messages/?page=${page}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
      cache: 'no-store',
    }).then(async (response) => {
      if (!response.ok) throw new Error('Could not load messages');
      const data = await response.json();
      if (controller.signal.aborted) return;
      setMessages(data.messages);
      setLastPage(data.lastPage);
      setStatus('ready');
    }).catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    return () => controller.abort();
  }, [page, token]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-slate-950">Contact Messages</h1>
      {status === 'loading' && <p role="status">Loading messages…</p>}
      {status === 'error' && <p role="alert">Could not load messages. Refresh the page to retry.</p>}
      {status === 'ready' && (messages.length ? messages.map((entry) => (
        <article key={entry.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap justify-between gap-2">
            <h2 className="font-bold text-slate-950">{entry.subject}</h2>
            <time dateTime={entry.createdAt} className="text-xs text-slate-600">
              {new Date(entry.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })}
            </time>
          </div>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
            <span>{entry.name}</span><a className="text-blue-800 hover:underline" href={`mailto:${entry.email}`}>{entry.email}</a>
            <a className="text-blue-800 hover:underline" href={`tel:${entry.phone.replace(/[^+\d]/g, '')}`}>{entry.phone}</a>
          </p>
          <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-800">{entry.message}</p>
        </article>
      )) : <p>No contact messages yet.</p>)}
      {status === 'ready' && lastPage > 1 && (
        <nav aria-label="Message pages" className="flex justify-end gap-4 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="font-semibold text-blue-800 disabled:opacity-40">Previous</button>
          <span>Page {page} of {lastPage}</span>
          <button type="button" disabled={page >= lastPage} onClick={() => setPage(page + 1)} className="font-semibold text-blue-800 disabled:opacity-40">Next</button>
        </nav>
      )}
    </div>
  );
}
