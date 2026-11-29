import { SeoBacklinkDirectory } from '@/src/components/SeoBreadcrumbNav';
import { XmaxPublicShell } from '@/src/components/XmaxPublicShell';
import { buildBreadcrumbJsonLd, buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Test Tools — X.MAX | Interactive Creative & Reels Studio Simulator',
  description:
    'Inspect live Adobe Photoshop CC static ad compositions and Adobe After Effects CC high-retention motion reels in your browser before launching.',
  path: '/demos',
});

export default function DemosPage() {
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Test Tools', path: '/demos' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <SeoBacklinkDirectory />
      <XmaxPublicShell currentRoute="demos" />
    </>
  );
}
