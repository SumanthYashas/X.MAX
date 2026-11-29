import type { Metadata } from 'next';
import Script from 'next/script';
import { getIntegrationEnv } from '@/src/lib/analytics-store';
import { AuthProvider } from '@/src/lib/auth-context';
import { QuoteCartProvider } from '@/src/lib/quote-cart-context';
import { buildOrganizationJsonLd, getSiteOrigin } from '@/src/lib/seo';
import './globals.css';

const env = getIntegrationEnv();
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
  verification: env.googleSiteVerification
    ? { google: env.googleSiteVerification }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = buildOrganizationJsonLd();
  const safeGa = env.ga4MeasurementId.replace(/[^A-Za-z0-9_-]/g, '');
  const safeGtm = env.gtmContainerId.replace(/[^A-Za-z0-9_-]/g, '');
  const safePx = env.metaPixelId.replace(/[^0-9]/g, '');

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>
        {safeGtm && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${safeGtm}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
              title="GTM"
            />
          </noscript>
        )}

        <AuthProvider>
          <QuoteCartProvider>{children}</QuoteCartProvider>
        </AuthProvider>

        {safeGa && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${safeGa}`}
              strategy="afterInteractive"
            />
            <Script id="xmax-ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${safeGa}',{send_page_view:false});`}
            </Script>
          </>
        )}

        {safeGtm && (
          <Script id="xmax-gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${safeGtm}');`}
          </Script>
        )}

        {safePx && (
          <Script id="xmax-meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${safePx}');`}
          </Script>
        )}
      </body>
    </html>
  );
}
