import { SeoBacklinkDirectory } from '@/src/components/SeoBreadcrumbNav';
import { XmaxPublicShell } from '@/src/components/XmaxPublicShell';
import { buildBreadcrumbJsonLd, buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Custom Campaign Quote Builder — X.MAX | Calculate INR Estimate',
  description:
    'Combine Meta & Google Ads management, social ad creatives, Reels production, SEO, and bundled growth packages into a live X.MAX quotation.',
  path: '/quote',
});

export default function QuotePage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Custom Quote Builder', path: '/quote' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <SeoBacklinkDirectory />
      <XmaxPublicShell currentRoute="quote" />
    </>
  );
}
