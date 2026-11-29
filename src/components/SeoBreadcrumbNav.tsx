import Link from 'next/link';
import { BUNDLED_PACKAGES, SERVICE_CATEGORIES } from '@/src/data/xmaxCatalogue';

export function SeoBacklinkDirectory() {
  return (
    <nav aria-label="X.MAX Semantic Internal Backlinks" className="sr-only">
      <h2>X.MAX Digital Marketing Directory</h2>
      <ul>
        <li><Link href="/">X.MAX Performance Digital Marketing Home</Link></li>
        <li><Link href="/demos">Test Tools — Photoshop Ad &amp; After Effects Reels Showcase</Link></li>
        <li><Link href="/pricing">Digital Marketing Rate Card 2026–27</Link></li>
        <li><Link href="/packages">Turnkey Digital Marketing Packages</Link></li>
        <li><Link href="/terms">Terms, Conditions &amp; Ad Spend Policies</Link></li>
        <li><Link href="/quote">Custom Digital Marketing Quote Builder</Link></li>
        <li><Link href="/analytics">Analytics &amp; SEO Attribution Hub</Link></li>
      </ul>
      <ul>
        {SERVICE_CATEGORIES.map((cat) => (
          <li key={cat.id}>
            <Link href={`/pricing#${cat.id}`}>{cat.title}</Link>
          </li>
        ))}
        {BUNDLED_PACKAGES.map((pkg) => (
          <li key={pkg.id}>
            <Link href={`/packages#${pkg.id}`}>{pkg.name}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
