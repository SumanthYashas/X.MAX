import { AdminConsoleShell } from '@/src/components/admin/AdminConsoleShell';
import { buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Super Admin Console — X.MAX',
  description: 'Multi-Super-Admin governance and full 13-module X.MAX operations workspace.',
  path: '/super-admin',
  noIndex: true,
});

export default function SuperAdminPage() {
  return <AdminConsoleShell portalMode="super_admin" />;
}
