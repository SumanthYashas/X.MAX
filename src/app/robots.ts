import type { MetadataRoute } from 'next';
import { getSiteOrigin } from '@/src/lib/seo';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
