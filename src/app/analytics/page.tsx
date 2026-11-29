import { SeoBacklinkDirectory } from '@/src/components/SeoBreadcrumbNav';
import { XmaxPublicShell } from '@/src/components/XmaxPublicShell';
import { buildBreadcrumbJsonLd, buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Analytics & SEO Hub — X.MAX | Live Attribution, GeoIP & Sitemap',
  description:
    'Live visitor attribution, unique vs returning tracking, Meta CAPI event diagnostics, and Search Console sitemap verification for X.MAX.',
  path: '/analytics',
});

export default function AnalyticsPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Analytics & SEO Hub', path: '/analytics' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <SeoBacklinkDirectory />
      <XmaxPublicShell currentRoute="analytics" />
    </>
  );
}
