import { AdminConsoleShell } from '@/src/components/admin/AdminConsoleShell';
import { buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Admin Dashboard — X.MAX',
  description: 'Module-scoped X.MAX operations dashboard.',
  path: '/admin',
  noIndex: true,
});

export default function AdminDashboardPage() {
  return <AdminConsoleShell portalMode="admin" />;
}
