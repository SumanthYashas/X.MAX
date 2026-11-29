import { AdminLoginScreen } from '@/src/components/admin/AdminAuthScreens';
import { buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Staff Sign-In — X.MAX Operations',
  description: 'Protected X.MAX administrator and Super Admin sign-in portal.',
  path: '/admin/login',
  noIndex: true,
});

export default function AdminLoginPage() {
  return <AdminLoginScreen />;
}
