'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { adminApi } from '@/lib/api/admin';
import {
  Building,
  ShieldCheck,
  Users,
  MessageSquare,
  FileText,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Crown,
  IndianRupee,
} from 'lucide-react';
import PriceDisplay from '@/components/common/PriceDisplay';

export default function AdminDashboardPage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof adminApi.getDashboard>>['data'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    adminApi.getDashboard().then(({ data: dashboard }) => {
      if (active) setData(dashboard || null);
    }).catch(() => {
      if (active) setLoadError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const stats = data?.stats;
  const recentProperties = data?.recent_properties || [];
  const formatCount = (value?: number) => Number.isFinite(value) ? Number(value).toLocaleString('en-IN') : '—';
  const paymentTotal = stats?.total_prime_payments;
  const statCards = [
    { label: 'Registered Users & Agents', value: formatCount(stats?.total_users), detail: stats?.total_agents == null ? '' : `${formatCount(stats.total_agents)} agents included`, icon: Users, href: '/admin/users/' },
    { label: 'Total Listings', value: formatCount(stats?.total_properties), detail: `${formatCount(stats?.published_properties)} active · ${formatCount(stats?.pending_properties)} pending`, icon: Building, href: '/admin/properties/' },
    { label: 'Verified Properties', value: formatCount(stats?.verified_properties), icon: ShieldCheck, href: '/admin/property-verification/' },
    { label: 'Active Prime Members', value: stats?.active_prime_members == null ? '00' : formatCount(stats.active_prime_members), detail: stats?.active_prime_members == null ? 'Backend total unavailable' : '', icon: Crown, href: '/admin/prime-memberships/' },
    { label: 'Total Buyer Inquiries', value: formatCount(stats?.total_inquiries), icon: MessageSquare, href: '/admin/inquiries/' },
    { label: 'Total Blog Articles', value: formatCount(stats?.total_blogs), icon: FileText, href: '/admin/blog/' },
    { label: 'Total Prime Payments', value: Number.isFinite(paymentTotal) ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Number(paymentTotal)) : '00', detail: paymentTotal == null ? 'Payment total unavailable' : '', icon: IndianRupee, href: '/admin/prime-memberships/' },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Superadmin Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#102653] via-[#0a1b3b] to-[#061227] text-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-purple-500/30 space-y-6">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-10 w-80 h-80 bg-pink-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-[#123776] via-[#2454a8] to-[#102d68] text-white text-xs font-black uppercase tracking-wider shadow-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Superadmin Control Desk</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Shreeji Plot Platform Overview & Audit Command Center
            </h1>
            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed font-medium">
              Manage property verification queues, review seller title deeds, monitor agent subscriptions, and customize website hero sliders.
            </p>
          </div>

          {/* Quick Action Pills */}
          <div className="flex flex-wrap lg:flex-col gap-3 shrink-0">
            <Link
              href="/admin/property-verification"
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#123776] via-[#2454a8] to-[#102d68] hover:opacity-95 text-white text-xs font-extrabold shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Property Audits ({formatCount(stats?.pending_properties)} Pending)</span>
            </Link>

            <Link
              href="/admin/prime-memberships"
              className="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Crown className="w-4 h-4 fill-amber-950 text-amber-950" />
              <span>Prime Plan CMS</span>
            </Link>
          </div>
        </div>
      </div>

      {loading && <p role="status" className="text-sm text-slate-600">Loading dashboard totals…</p>}
      {loadError && <p role="alert" className="text-sm text-rose-700">Could not load dashboard totals. Refresh to retry.</p>}
      <section aria-label="Dashboard totals" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, detail, href, icon: Icon }) => (
          <Link key={label} href={href} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-blue-800">
            <Icon className="size-9 rounded-lg bg-blue-50 p-2 text-blue-900" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-slate-700">{label}</h2>
              <p className="mt-1 text-2xl font-black text-slate-950">{value}</p>
              {detail && <p className="mt-1 text-xs text-slate-600">{detail}</p>}
            </div>
          </Link>
        ))}
      </section>

      {/* Main Admin Workstation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Property Submissions Queue (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Recent Property Submissions</h2>
              <p className="text-xs text-slate-500">Live listings pending verification or recently approved</p>
            </div>
            <Link
              href="/admin/properties"
              className="text-xs font-bold text-[#204d9d] hover:underline flex items-center gap-1"
            >
              <span>View All Properties</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentProperties.length > 0 ? (
              recentProperties.map((prop) => (
                <div
                  key={prop.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/70 hover:bg-slate-100/80 border border-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={prop.primary_image || (prop.images && prop.images[0]?.url) || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'}
                      alt={prop.title}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase border ${
                          prop.status === 'published'
                            ? 'bg-purple-50 text-purple-900 border-purple-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}>
                          {prop.status}
                        </span>
                        <span className="text-[11px] text-slate-400 font-semibold">For {prop.listing_type}</span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">{prop.title}</h4>
                      <div className="text-xs text-slate-500">
                        {prop.city?.name} • <PriceDisplay price={prop.price} monthlyRent={prop.monthly_rent} listingType={prop.listing_type} size="sm" />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <Link
                      href={`/property/${prop.slug}`}
                      target="_blank"
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#204d9d] text-xs font-bold shadow-2xs flex items-center gap-1 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View Live</span>
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
                No recent property listings found.
              </div>
            )}
          </div>
        </div>

        {/* Verification & Quick Control Sidebar (1 col) */}
        <div className="space-y-6">
          {/* Verification Audit Desk Box */}
          <div className="bg-gradient-to-br from-[#102653] via-[#0a1b3b] to-[#061227] text-white rounded-3xl p-6 border border-purple-500/30 shadow-xl space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Verification Audit Desk</span>
              </div>
              <h3 className="text-lg font-black text-white">4-Step Verification Desk</h3>
              <p className="text-xs text-purple-200/80 leading-relaxed font-medium">
                Verify title deeds, owner identity, physical site photos, and floor plans to issue the official <strong>Shreeji Plot Verified Listing</strong> badge.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-950/60 border border-purple-500/20 text-xs space-y-1.5">
              <div className="flex items-center justify-between font-bold text-amber-300">
                <span>Pending Review Queue</span>
                <span>{formatCount(stats?.pending_properties)} Properties</span>
              </div>
            </div>

            <Link
              href="/admin/property-verification"
              className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-[#123776] via-[#2454a8] to-[#102d68] hover:opacity-95 text-white text-xs font-black shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Review Verification Desk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Prime Subscriptions CMS Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                <Crown className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Prime Memberships CMS</span>
              </div>
              <span className="text-[10px] font-black text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                3 Plans
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Review Prime plan settings and subscriber information.
            </p>
            <Link
              href="/admin/prime-memberships"
              className="w-full py-2.5 px-4 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#204d9d] text-xs font-black shadow-2xs flex items-center justify-center gap-2 transition-all"
            >
              <span>Manage Prime Plans & Users</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
