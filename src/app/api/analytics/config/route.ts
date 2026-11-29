import { NextRequest, NextResponse } from 'next/server';
import { getIntegrationEnv, resolveRequestOrigin } from '@/src/lib/analytics-store';

export async function GET(req: NextRequest) {
  const env = getIntegrationEnv();
  const origin = resolveRequestOrigin(req.headers);

  return NextResponse.json({
    siteUrl: origin,
    sitemapUrl: `${origin}/sitemap.xml`,
    robotsUrl: `${origin}/robots.txt`,
    ga4MeasurementId: env.ga4MeasurementId || null,
    gtmContainerId: env.gtmContainerId || null,
    googleSiteVerification: env.googleSiteVerification || null,
    metaPixelId: env.metaPixelId || null,
    capiConfigured: Boolean(env.metaPixelId && env.metaCapiAccessToken),
    capiTestMode: Boolean(env.metaCapiTestEventCode),
    gscApiConfigured: Boolean(env.gscAccessToken),
  });
}
