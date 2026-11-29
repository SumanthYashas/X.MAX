import { AcceptInviteScreen } from '@/src/components/admin/AdminAuthScreens';
import { buildRouteMetadata } from '@/src/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Accept Staff Invitation — X.MAX Operations',
  description: 'Single-use invitation verification portal for X.MAX administrators.',
  path: '/admin/accept-invite',
  noIndex: true,
});

export default function AcceptInvitePage() {
  return <AcceptInviteScreen />;
}
