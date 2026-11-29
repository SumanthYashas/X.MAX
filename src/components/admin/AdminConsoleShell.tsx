'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Briefcase,
  ExternalLink,
  FileText,
  Globe,
  Inbox,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/src/lib/auth-context';
import { ADMIN_MODULES, type ModuleKey } from '@/src/types/rbac';
import { AdminManagementPanel } from './AdminManagementPanel';
import {
  ActivityLogsModulePanel,
  CustomersModulePanel,
  DashboardModulePanel,
  InquiriesModulePanel,
  OrdersModulePanel,
  PricingModulePanel,
  ProjectsModulePanel,
  QuotationsModulePanel,
  ReportsModulePanel,
  ServicesModulePanel,
  SettingsModulePanel,
  WebsiteContentModulePanel,
} from './ModulePanels';

interface AdminConsoleShellProps {
  portalMode: 'super_admin' | 'admin';
}

const MODULE_ICONS: Record<ModuleKey, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  services: Layers,
  pricing: Package,
  customers: Users,
  inquiries: Inbox,
  orders: ShoppingBag,
  quotations: FileText,
  projects: Briefcase,
  reports: BarChart3,
  website_content: Globe,
  admin_management: ShieldCheck,
  activity_logs: Activity,
  settings: Settings,
};

class AdminErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900 space-y-3">
          <p className="font-semibold">Module Render Error</p>
          <p className="text-xs text-red-800">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="px-3 py-1.5 rounded-lg bg-[#111418] text-white text-xs font-medium cursor-pointer"
          >
            Reload Module
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function AdminConsoleShell({ portalMode }: AdminConsoleShellProps) {
  const router = useRouter();
  const {
    firebaseUser,
    adminProfile,
    authLoading,
    serverVerified,
    isAuthorizedStaff,
    isSuperAdmin,
    signOutAdmin,
    hasPerm,
  } = useAdminAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const visibleModules = useMemo(() => {
    return ADMIN_MODULES.filter((m) => {
      if (m.key === 'admin_management') {
        return portalMode === 'super_admin' && isSuperAdmin;
      }
      return hasPerm(m.key, 'view');
    });
  }, [hasPerm, isSuperAdmin, portalMode]);

  const [activeModule, setActiveModule] = useState<ModuleKey>('dashboard');

  useEffect(() => {
    if (visibleModules.length === 0) return;
    if (!visibleModules.some((m) => m.key === activeModule)) {
      setActiveModule(visibleModules[0].key);
    }
  }, [activeModule, visibleModules]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center p-6">
        <div className="text-sm font-mono text-slate-600">
          Verifying X.MAX session credentials...
        </div>
      </div>
    );
  }

  if (!firebaseUser || !isAuthorizedStaff || !adminProfile) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 space-y-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#111418] text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-semibold text-[#111418]">Administrator Sign-In Required</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Access to the X.MAX backend workspace is restricted to authorized Super Admin and
            invited Admin accounts.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#111418] text-white text-xs font-semibold hover:bg-slate-800"
            >
              Go to Staff Sign-In
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Public Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (portalMode === 'super_admin' && !isSuperAdmin) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-amber-200 bg-white p-8 space-y-4 shadow-sm">
          <h1 className="text-lg font-semibold text-[#111418]">Super Admin Clearance Required</h1>
          <p className="text-sm text-slate-600">
            Your account ({adminProfile.email}) is a module-scoped Admin. You can access your
            permitted modules inside the standard Admin Dashboard.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <Link
              href="/admin"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#ff5512] text-white text-xs font-semibold hover:bg-[#e5480c]"
            >
              Open My Admin Dashboard
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeModuleMeta =
    ADMIN_MODULES.find((m) => m.key === activeModule) ?? ADMIN_MODULES[0];

  const renderPanel = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardModulePanel onSelectModule={setActiveModule} />;
      case 'services':
        return <ServicesModulePanel />;
      case 'pricing':
        return <PricingModulePanel />;
      case 'customers':
        return <CustomersModulePanel />;
      case 'inquiries':
        return <InquiriesModulePanel />;
      case 'orders':
        return <OrdersModulePanel />;
      case 'quotations':
        return <QuotationsModulePanel />;
      case 'projects':
        return <ProjectsModulePanel />;
      case 'reports':
        return <ReportsModulePanel />;
      case 'website_content':
        return <WebsiteContentModulePanel />;
      case 'admin_management':
        return <AdminManagementPanel />;
      case 'activity_logs':
        return <ActivityLogsModulePanel />;
      case 'settings':
        return <SettingsModulePanel />;
      default:
        return <DashboardModulePanel onSelectModule={setActiveModule} />;
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/assets/aistudio/Asset_1_964a5860.png"
            alt="X.MAX"
            className="h-4 w-auto object-contain"
          />
          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#111418]">
            {portalMode === 'super_admin' ? 'SUPER ADMIN' : 'ADMIN'}
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleModules.length === 0 ? (
          <div className="px-3 py-4 text-xs text-slate-500">
            No modules are currently enabled for this account. Contact a Super Admin.
          </div>
        ) : (
          visibleModules.map((mod) => {
            const Icon = MODULE_ICONS[mod.key];
            const isActive = activeModule === mod.key;
            return (
              <button
                key={mod.key}
                type="button"
                onClick={() => {
                  setActiveModule(mod.key);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#111418] text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#111418]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{mod.label}</span>
              </button>
            );
          })
        )}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-3 bg-slate-50/70">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#111418] truncate">{adminProfile.fullName}</p>
          <p className="text-[11px] text-slate-500 truncate">{adminProfile.email}</p>
          <p className="mt-1 text-[10px] font-mono uppercase text-slate-500">
            {adminProfile.role === 'super_admin' ? 'Unrestricted Super Admin' : 'Scoped Module Admin'}
            {serverVerified ? ' · Verified Token' : ''}
          </p>
        </div>

        {isSuperAdmin && (
          <Link
            href={portalMode === 'super_admin' ? '/admin' : '/super-admin'}
            className="block w-full text-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-50"
          >
            {portalMode === 'super_admin' ? 'Preview Scoped Admin Portal' : 'Open Super Admin Console'}
          </Link>
        )}

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-50"
          >
            Site <ExternalLink className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={async () => {
              await signOutAdmin();
              router.push('/admin/login');
            }}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-white text-[11px] font-medium text-red-700 hover:bg-red-50 cursor-pointer"
          >
            Sign Out <LogOut className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#111418] flex">
      {/* Desktop 260px Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 border-r border-slate-200 bg-white flex-col sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[260px] bg-white h-full border-r border-slate-200">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 border-b border-slate-200 bg-white px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
              aria-label="Open admin navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs font-mono text-slate-500 truncate">
              <span>X.MAX</span>
              <span className="mx-1.5 text-slate-300">/</span>
              <span>{portalMode === 'super_admin' ? 'Super Admin' : 'Admin'}</span>
              <span className="mx-1.5 text-slate-300">/</span>
              <span className="text-[#111418] font-semibold">{activeModuleMeta.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/analytics"
              className="text-xs font-medium text-slate-600 hover:text-[#111418] hidden sm:inline"
            >
              Analytics Hub
            </Link>
            <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
              {visibleModules.length} / 13 Modules
            </span>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1320px] w-full mx-auto">
          {visibleModules.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-2">
              <p className="text-base font-semibold text-[#111418]">No Module Permissions Assigned</p>
              <p className="text-sm text-slate-600">
                Your administrator account is active, but no module permissions are currently enabled.
                Ask a Super Admin to assign permissions under Admin Management.
              </p>
            </div>
          ) : (
            <AdminErrorBoundary>{renderPanel()}</AdminErrorBoundary>
          )}
        </main>
      </div>
    </div>
  );
}
