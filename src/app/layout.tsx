import type { Metadata } from 'next';
import { QuoteCartProvider } from '@/src/lib/quote-cart-context';
import { buildOrganizationJsonLd, getSiteOrigin } from '@/src/lib/seo';
import './globals.css';

const origin = getSiteOrigin();

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: 'X.MAX — Ideas Into Impact | Performance Digital Marketing Agency 2026–27',
    template: '%s',
  },
  description:
    'X.MAX Digital Marketing Agency — Paid Ads, Social Media Creatives, Reels Video Ads, SEO & Conversion Funnels Catalogue 2026–27 starting from ₹300.',
  openGraph: {
    type: 'website',
    siteName: 'X.MAX',
    title: 'X.MAX — Ideas Into Impact',
    description:
      'Performance Meta & Google Ads, scroll-stopping ad creatives, UGC reels, technical SEO, and conversion funnels starting from ₹300.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = buildOrganizationJsonLd();

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>
        <QuoteCartProvider>{children}</QuoteCartProvider>
      </body>
    </html>
  );
}
