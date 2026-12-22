'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Building2, Eye, EyeOff, Mail, Lock, LogIn } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const accountTypes = [
  { id: 'user', label: 'Buyer User' },
  { id: 'agent', label: 'RERA Agent' },
  { id: 'admin', label: 'Admin' },
] as const;

export default function LoginForm({ redirect }: { redirect?: string }) {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [accountType, setAccountType] = useState<(typeof accountTypes)[number]['id']>(
    redirect && /^\/admin(?:\/|[?#]|$)/i.test(redirect) ? 'admin' : 'user',
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    const user = await login(data);
    setLoading(false);
    if (user) {
      const adminDestination = redirect && /^\/admin(?:\/|[?#]|$)/i.test(redirect);
      if (user.role === 'admin') {
        router.replace(adminDestination ? redirect : '/admin/');
      } else {
        router.replace(adminDestination ? '/dashboard/' : redirect || '/dashboard/');
      }
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xl space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#c026d3] text-white flex items-center justify-center mx-auto shadow-md">
          <Building2 className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Welcome to Shreeji Plot
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          {accountType === 'admin'
            ? 'Enter your administrator account details.'
            : accountType === 'agent'
              ? 'Sign in to manage your listings and inquiries.'
              : 'Sign in to manage your properties, saved listings, and inquiries.'}
        </p>
      </div>

      <fieldset className="rounded-2xl border border-purple-100 bg-purple-50/60 px-3 pb-3">
        <legend className="mx-auto px-2 text-xs font-bold text-purple-700">Sign in as</legend>
        <div className="grid grid-cols-3 gap-2">
          {accountTypes.map(({ id, label }) => (
            <label key={id} className="cursor-pointer">
              <input
                type="radio"
                name="account-type"
                value={id}
                checked={accountType === id}
                onChange={() => setAccountType(id)}
                className="peer sr-only"
              />
              <span className="block rounded-xl border border-slate-200 bg-white px-2 py-2 text-center text-xs font-bold text-slate-700 peer-checked:border-purple-700 peer-checked:bg-purple-700 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-purple-700 peer-focus-visible:ring-offset-2">
                {label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="login-email"
              autoComplete="username"
              type="email"

              {...register('email')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:border-[#9333ea] focus:ring-1 focus:ring-[#9333ea] outline-none font-medium"
            />
          </div>
          {errors.email && (
            <p className="text-[11px] text-rose-600 mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="login-password" className="text-xs font-bold text-slate-700">Password</label>
            <Link
              href="/forgot-password"
              className="text-[11px] font-bold text-[#9333ea] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="login-password"
              autoComplete="current-password"
              type={showPassword ? 'text' : 'password'}

              {...register('password')}
              className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:border-[#9333ea] focus:ring-1 focus:ring-[#9333ea] outline-none font-medium"
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-controls="login-password"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-slate-500 hover:text-purple-700 focus-visible:outline-2 focus-visible:outline-purple-700"
            >
              {showPassword ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-[11px] text-rose-600 mt-1">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#c026d3] hover:opacity-95 text-white font-extrabold text-sm shadow-md shadow-purple-500/25 transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>{loading ? 'Signing in...' : 'Sign In'}</span>
        </button>
      </form>

      <div className="text-center pt-2 text-xs text-slate-500 font-medium">
        Don&apos;t have an account yet?{' '}
        <Link href="/register" className="font-bold text-[#9333ea] hover:underline">
          Create Account
        </Link>
      </div>
    </div>
  );
}
