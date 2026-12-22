'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import Breadcrumbs from '@/components/common/Breadcrumbs';

const emails = ['contact@shreejiplot.in', 'suppor@shreejiplot.in'];
const mobile = '+91-9462732714';
const address = 'Vatsal Tower, The Elysian, Jyotibha Rao College Circle, Sunder Singh Bhandari Nagar, Ganesh Nagar, Ramnagar, Jaipur, Jaipur Nagar Nigam Area, Rajasthan 302019';
const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-700 focus:outline-none';
const panel = 'rounded-2xl border border-slate-200 bg-white p-6';

export default function ContactPage() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    setStatus('sending');
    try {
      const response = await fetch('/api/contact-messages/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || 'Could not send your message.');
      }
      form.reset();
      setStatus('sent');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not send your message.');
      setStatus('error');
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Contact Us' }]} />
      <h1 className="text-3xl font-black text-slate-950 sm:text-4xl">Contact Shreeji Plot</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className={`${panel} space-y-5`}>
          <h2 className="text-xl font-bold text-slate-950">Send an Official Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1 text-sm font-semibold">Your Name<input name="name" autoComplete="name" required maxLength={120} className={input} /></label>
              <label className="block space-y-1 text-sm font-semibold">Email Address<input name="email" type="email" autoComplete="email" required maxLength={254} className={input} /></label>
              <label className="block space-y-1 text-sm font-semibold">Phone Number<input name="phone" type="tel" autoComplete="tel" minLength={7} maxLength={24} required className={input} /></label>
              <label className="block space-y-1 text-sm font-semibold">Subject
                <select name="subject" className={input}>
                  <option>General Support</option><option>Property Verification Inquiry</option><option>Listing Assistance</option><option>RERA Partnership</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1 text-sm font-semibold">Your Message<textarea name="message" required rows={5} maxLength={4000} className={input} /></label>
            {status === 'sent' && <p role="status" className="text-sm font-semibold text-emerald-700">Your message was sent to the Shreeji Plot admin team.</p>}
            {status === 'error' && <p role="alert" className="text-sm text-rose-700">{error}</p>}
            <button type="submit" disabled={status === 'sending'} className="rounded-xl bg-[#123776] px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-900 disabled:opacity-50">
              {status === 'sending' ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </section>

        <div className="space-y-5">
          <section className="space-y-4 rounded-2xl bg-[#102653] p-6 text-white">
            <h2 className="text-lg font-bold">Direct Contact</h2>
            {emails.map((email) => (
              <a key={email} href={`mailto:${email}`} className="flex items-center gap-2 text-sm hover:underline">
                <Mail className="size-4 shrink-0 text-amber-300" aria-hidden="true" /> {email}
              </a>
            ))}
            <a href="tel:+919462732714" className="flex items-center gap-2 text-sm hover:underline">
              <Phone className="size-4 shrink-0 text-amber-300" aria-hidden="true" /> {mobile}
            </a>
          </section>
          <section className={`${panel} space-y-3`}>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-950"><MapPin className="size-5 text-blue-800" aria-hidden="true" /> Jaipur Office</h2>
            <address className="text-sm not-italic leading-6 text-slate-700">{address}</address>
          </section>
        </div>
      </div>
    </div>
  );
}
