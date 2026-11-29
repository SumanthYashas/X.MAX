import { SeoBacklinkDirectory } from '@/src/components/SeoBreadcrumbNav';
import { XmaxPublicShell } from '@/src/components/XmaxPublicShell';
import {
  buildBreadcrumbJsonLd,
  buildOfferCatalogJsonLd,
  buildRouteMetadata,
} from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Digital Marketing Growth Packages — X.MAX | Turnkey Scopes',
  description:
    'Compare five structured X.MAX digital marketing packages from Social Launch Kit (₹15,000) to Omnichannel Growth Scale (₹75,000).',
  path: '/packages',
});

export default function PackagesPage() {
  const catalogJsonLd = buildOfferCatalogJsonLd();
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Growth Packages', path: '/packages' },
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
      <XmaxPublicShell currentRoute="packages" />
    </>
  );
}
