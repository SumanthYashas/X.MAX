import { SeoBacklinkDirectory } from '@/src/components/SeoBreadcrumbNav';
import { XmaxPublicShell } from '@/src/components/XmaxPublicShell';
import { buildBreadcrumbJsonLd, buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'X.MAX — Ideas Into Impact | Performance Digital Marketing Agency 2026–27',
  description:
    'Full-funnel performance digital marketing: Meta & Google Ads, scroll-stopping ad creatives, high-retention Reels production, technical SEO, and conversion funnels starting from ₹300.',
  path: '/',
});

export default function HomePage() {
  const breadcrumb = buildBreadcrumbJsonLd([{ name: 'Home', path: '/' }]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <SeoBacklinkDirectory />
      <XmaxPublicShell currentRoute="home" />
    </>
  );
}
