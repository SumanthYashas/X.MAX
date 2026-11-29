import { SeoBacklinkDirectory } from '@/src/components/SeoBreadcrumbNav';
import { XmaxPublicShell } from '@/src/components/XmaxPublicShell';
import {
  ADDITIONAL_CHARGES,
  COMMERCIAL_TERMS,
  QUOTATION_POLICY,
} from '@/src/data/xmaxCatalogue';
import { buildBreadcrumbJsonLd, buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Campaign Terms & Ad Policies — X.MAX | Billing & SLA 2026–27',
  description:
    'Transparent milestone payment terms, A/B creative revision policies, priority campaign rush fees, and direct client ad-spend management.',
  path: '/terms',
});

export default function TermsPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Terms & Charges', path: '/terms' },
  ]);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      ...COMMERCIAL_TERMS.map((item) => ({
        '@type': 'Question',
        name: item.term,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.condition,
        },
      })),
      ...ADDITIONAL_CHARGES.map((chg) => ({
        '@type': 'Question',
        name: chg.name,
        acceptedAnswer: {
          '@type': 'Answer',
          text: chg.priceLabel,
        },
      })),
      ...QUOTATION_POLICY.map((note, idx) => ({
        '@type': 'Question',
        name: `Quotation & Billing Policy ${idx + 1}`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: note,
        },
      })),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SeoBacklinkDirectory />
      <XmaxPublicShell currentRoute="terms" />
    </>
  );
}
