import type { Metadata } from 'next';
import { BUNDLED_PACKAGES, SERVICE_CATEGORIES } from '../data/xmaxCatalogue';

export function getSiteOrigin(): string {
  const raw = process.env.APP_URL || '';
  if (raw && raw.startsWith('http') && !raw.includes('MY_APP_URL')) {
    return raw.replace(/\/+$/, '');
  }
  return 'https://xmax.agency';
}

export function buildRouteMetadata(params: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const origin = getSiteOrigin();
  const canonicalUrl = `${origin}${params.path === '/' ? '' : params.path}`;

  return {
    title: params.title,
    description: params.description,
    keywords: params.keywords ?? [
      'digital marketing agency',
      'Meta Ads agency India',
      'Google Ads management',
      'ad creative studio',
      'Reels video production',
      'technical SEO services',
      'conversion landing pages',
      'X.MAX',
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    robots: params.noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    openGraph: {
      type: 'website',
      siteName: 'X.MAX',
      title: params.title,
      description: params.description,
      url: canonicalUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title: params.title,
      description: params.description,
    },
  };
}

export function buildOrganizationJsonLd() {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'X.MAX',
    url: origin,
    description:
      'Performance digital marketing agency specializing in Meta & Google Ads, social ad creatives, high-retention Reels video ads, technical SEO, and conversion funnels starting from ₹300.',
    priceRange: '₹300 - ₹75,000',
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    telephone: '+91-78290-35362',
    serviceType: SERVICE_CATEGORIES.map((c) => c.title),
    sameAs: [
      `${origin}/pricing`,
      `${origin}/packages`,
      `${origin}/demos`,
      `${origin}/quote`,
    ],
  };
}

export function buildOfferCatalogJsonLd() {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'X.MAX Digital Marketing Rate Card & Growth Packages 2026–27',
    url: `${origin}/pricing`,
    itemListElement: [
      ...BUNDLED_PACKAGES.map((pkg, idx) => ({
        '@type': 'Offer',
        position: idx + 1,
        name: pkg.name,
        description: pkg.audience,
        price: String(pkg.price),
        priceCurrency: 'INR',
        url: `${origin}/packages#${pkg.id}`,
      })),
    ],
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path === '/' ? '' : item.path}`,
    })),
  };
}
