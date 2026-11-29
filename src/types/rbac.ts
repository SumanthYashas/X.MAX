export const BOOTSTRAP_SUPER_ADMIN_EMAIL = 'hydrayashas@gmail.com';

export const ADMIN_MODULES = [
  { key: 'dashboard', label: 'Dashboard', description: 'KPI overview, revenue pipeline, and live visitor telemetry' },
  { key: 'services', label: 'Services', description: 'Digital marketing rate card deliverables & category pricing' },
  { key: 'pricing', label: 'Pricing', description: 'Turnkey growth packages, bundles & commercial add-ons' },
  { key: 'customers', label: 'Customers', description: 'Client directory, industry tags & account notes' },
  { key: 'inquiries', label: 'Inquiries', description: 'Inbound leads and custom quote submissions' },
  { key: 'orders', label: 'Orders', description: 'Confirmed campaign orders & milestone payment tracking' },
  { key: 'quotations', label: 'Quotations', description: 'Commercial proposals, status workflow & order conversion' },
  { key: 'projects', label: 'Projects', description: 'Active campaign execution stages & delivery schedules' },
  { key: 'reports', label: 'Reports', description: 'Revenue analytics, conversion snapshots & CSV exports' },
  { key: 'website_content', label: 'Website content', description: 'Public storefront headlines & page-level SEO overrides' },
  { key: 'admin_management', label: 'Admin management', description: 'Super Admins, invites & granular module permissions' },
  { key: 'activity_logs', label: 'Activity logs', description: 'Immutable audit trail across admin actions' },
  { key: 'settings', label: 'Settings', description: 'Global agency desk, SEO defaults & security settings' },
] as const;

export type ModuleKey = (typeof ADMIN_MODULES)[number]['key'];
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete';
export type AdminRole = 'super_admin' | 'admin';
export type AdminStatus = 'active' | 'suspended' | 'revoked';

export interface ModulePermission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export type PermissionsMap = Record<ModuleKey, ModulePermission>;

export interface AdminUserProfile {
  uid: string;
  email: string;
  fullName: string;
  role: AdminRole;
  status: AdminStatus;
  permissions: PermissionsMap;
  invitedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminInvitationRecord {
  tokenHash: string;
  email: string;
  targetRole: AdminRole;
  presetPermissions: PermissionsMap;
  invitedByUid: string;
  invitedByEmail: string;
  status: 'pending' | 'accepted' | 'revoked';
  expiresAt?: unknown;
  createdAt?: unknown;
}

export function buildEmptyPermissions(): PermissionsMap {
  return {
    dashboard: { view: false, create: false, edit: false, delete: false },
    services: { view: false, create: false, edit: false, delete: false },
    pricing: { view: false, create: false, edit: false, delete: false },
    customers: { view: false, create: false, edit: false, delete: false },
    inquiries: { view: false, create: false, edit: false, delete: false },
    orders: { view: false, create: false, edit: false, delete: false },
    quotations: { view: false, create: false, edit: false, delete: false },
    projects: { view: false, create: false, edit: false, delete: false },
    reports: { view: false, create: false, edit: false, delete: false },
    website_content: { view: false, create: false, edit: false, delete: false },
    admin_management: { view: false, create: false, edit: false, delete: false },
    activity_logs: { view: false, create: false, edit: false, delete: false },
    settings: { view: false, create: false, edit: false, delete: false },
  };
}

export function buildFullSuperAdminPermissions(): PermissionsMap {
  return {
    dashboard: { view: true, create: true, edit: true, delete: true },
    services: { view: true, create: true, edit: true, delete: true },
    pricing: { view: true, create: true, edit: true, delete: true },
    customers: { view: true, create: true, edit: true, delete: true },
    inquiries: { view: true, create: true, edit: true, delete: true },
    orders: { view: true, create: true, edit: true, delete: true },
    quotations: { view: true, create: true, edit: true, delete: true },
    projects: { view: true, create: true, edit: true, delete: true },
    reports: { view: true, create: true, edit: true, delete: true },
    website_content: { view: true, create: true, edit: true, delete: true },
    admin_management: { view: true, create: true, edit: true, delete: true },
    activity_logs: { view: true, create: true, edit: true, delete: true },
    settings: { view: true, create: true, edit: true, delete: true },
  };
}

export function sanitizePermissionsMap(
  input: Partial<Record<ModuleKey, Partial<ModulePermission>>> | undefined,
  role: AdminRole
): PermissionsMap {
  if (role === 'super_admin') {
    return buildFullSuperAdminPermissions();
  }
  const base = buildEmptyPermissions();
  for (const mod of ADMIN_MODULES) {
    if (mod.key === 'admin_management') {
      base.admin_management = { view: false, create: false, edit: false, delete: false };
      continue;
    }
    const raw = input?.[mod.key];
    if (raw) {
      const canCreate = Boolean(raw.create);
      const canEdit = Boolean(raw.edit);
      const canDelete = Boolean(raw.delete);
      const canView = Boolean(raw.view) || canCreate || canEdit || canDelete;
      base[mod.key] = {
        view: canView,
        create: canCreate,
        edit: canEdit,
        delete: canDelete,
      };
    }
  }
  return base;
}

export function canAccessModule(
  profile: AdminUserProfile | null,
  moduleKey: ModuleKey,
  action: PermissionAction = 'view'
): boolean {
  if (!profile || profile.status !== 'active') return false;
  if (profile.role === 'super_admin') return true;
  if (moduleKey === 'admin_management') return false;
  return Boolean(profile.permissions?.[moduleKey]?.[action]);
}
