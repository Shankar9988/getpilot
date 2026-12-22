import type { Metadata } from 'next';
import { Open_Sans } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

const openSans = Open_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-open-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Shreeji Plot | Real Estate & Property Marketplace India',
  description:
    'Buy, Sell, and Rent 100% verified residential flats, luxury villas, builder floors, plots, and commercial properties on Shreeji Plot across Jaipur, Mumbai, Delhi NCR, Bengaluru, Pune, and Hyderabad.',
  keywords: [
    'Shreeji Plot',
    'Shreeji Plot',
    'real estate india',
    'buy flat jaipur',
    'luxury apartments mumbai',
    'plots for sale',
    'commercial office space',
    'verified property listings',
    'rera approved homes',
  ],
  authors: [{ name: 'Shreeji Plot Real Estate' }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://shreejiplot.in'),
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://shreejiplot.in',
    title: 'Shreeji Plot | Real Estate & Property Marketplace',
    description:
      'Buy, Sell, and Rent 100% verified residential flats, luxury villas, builder floors, plots, and commercial properties on Shreeji Plot',
    siteName: 'Shreeji Plot',
    images: [{ url: '/shreeji-plot-logo.webp', width: 480, height: 320, alt: 'Shreeji Plot logo' }],
  },
  twitter: {
    card: 'summary',
    title: 'Shreeji Plot | Verified Real Estate Marketplace',
    description: 'Discover genuine verified residential & commercial properties across India.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Shreeji Plot',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://shreejiplot.in',
    logo: new URL('/shreeji-plot-logo.webp', metadata.metadataBase ?? 'https://shreejiplot.in').href,
    description: 'Premier verified real-estate marketplace for residential and commercial properties in India.',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IN',
    },
  };

  return (
    <html lang="en" className={`scroll-smooth ${openSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className={`min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-indigo-600 selection:text-white ${openSans.className}`}>
        <ToastProvider>
          <AuthProvider>
            <FavoritesProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </FavoritesProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
