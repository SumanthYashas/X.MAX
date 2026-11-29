import { SeoBacklinkDirectory } from '@/src/components/SeoBreadcrumbNav';
import { XmaxPublicShell } from '@/src/components/XmaxPublicShell';
import {
  buildBreadcrumbJsonLd,
  buildOfferCatalogJsonLd,
  buildRouteMetadata,
} from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Digital Marketing Rate Card — X.MAX | Campaign Pricing 2026–27',
  description:
    'Transparent INR digital marketing rate card across Paid Ads, Social Media Creatives, Reels Video Production, Technical SEO, and Conversion Landing Funnels starting from ₹300.',
  path: '/pricing',
});

export default function PricingPage() {
  const catalogJsonLd = buildOfferCatalogJsonLd();
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Pricing Rate Card', path: '/pricing' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <SeoBacklinkDirectory />
      <XmaxPublicShell currentRoute="pricing" />
    </>
  );
}
