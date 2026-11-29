import type { MetadataRoute } from 'next';
import { getSiteOrigin } from '@/src/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin', '/admin/', '/super-admin', '/super-admin/'],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
