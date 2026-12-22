'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import LoginForm from '@/components/auth/LoginForm';

function PublicLoginForm() {
  const destination = useSearchParams().get('redirect');
  let redirect = '/dashboard';
  if (destination?.startsWith('/') && !destination.startsWith('//') && !destination.includes(String.fromCharCode(92))) {
    const url = new URL(destination, 'https://getplot.invalid');
    if (url.origin === 'https://getplot.invalid' && !/^\/admin(?:\/|$)/i.test(url.pathname)) {
      redirect = url.pathname + url.search + url.hash;
    }
  }
  return <LoginForm redirect={redirect} />;
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <Suspense fallback={<p>Loading sign-in form…</p>}>
        <PublicLoginForm />
      </Suspense>
    </div>
  );
}
