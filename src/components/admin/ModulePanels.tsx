'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Database,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '@/src/data/xmaxCatalogue';
import { useAdminAuth } from '@/src/lib/auth-context';
import {
  type DbActivityLogRecord,
  type DbCustomerRecord,
  type DbInquiryRecord,
  type DbOrderRecord,
  type DbPricingItemRecord,
  type DbProjectRecord,
  type DbQuotationRecord,
  type DbReportRecord,
  type DbServiceRecord,
  type DbSettingRecord,
  type DbWebsiteContentRecord,
  deleteModuleDocument,
  listModuleCollection,
  seedInitialCatalogIfEmpty,
  upsertModuleDocument,
} from '@/src/lib/xmax-db';
import { type ModuleKey } from '@/src/types/rbac';

function formatInr(val: number): string {
  return `₹${Math.round(Number(val) || 0).toLocaleString('en-IN')}`;
}

function formatTs(ts: unknown): string {
  if (!ts) return '—';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  return 'Just now';
}

interface ModuleHeaderProps {
  title: string;
  subtitle: string;
  onRefresh: () => void;
  onCreate?: () => void;
  createLabel?: string;
  extraAction?: React.ReactNode;
}

function ModuleHeader({
  title,
  subtitle,
  onRefresh,
  onCreate,
  createLabel = 'New Record',
  extraAction,
}: ModuleHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#111418]">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {extraAction}
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Refresh
        </button>
        {onCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ff5512] text-white text-xs font-semibold hover:bg-[#e5480c] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {createLabel}
          </button>
        )}
      </div>
    </div>
  );
}

function StatusBanner({ error, notice }: { error: string | null; notice: string | null }) {
  return (
    <>
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-start gap-2.5">
          <Check className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
    </>
  );
}

function NoViewPermissionCard({ moduleLabel }: { moduleLabel: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
      <p className="text-sm font-medium text-[#111418]">Access Restricted</p>
      <p className="mt-1 text-xs text-slate-500">
        Your administrator account does not currently hold View permission for {moduleLabel}.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. DASHBOARD OVERVIEW PANEL
// ---------------------------------------------------------------------------
export function DashboardModulePanel({
  onSelectModule,
}: {
  onSelectModule: (mod: ModuleKey) => void;
}) {
  const { adminProfile, isSuperAdmin, hasPerm } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [servicesCount, setServicesCount] = useState<number | null>(null);
  const [packagesCount, setPackagesCount] = useState<number | null>(null);
  const [inquiries, setInquiries] = useState<DbInquiryRecord[]>([]);
  const [orders, setOrders] = useState<DbOrderRecord[]>([]);
  const [projects, setProjects] = useState<DbProjectRecord[]>([]);
  const [quotations, setQuotations] = useState<DbQuotationRecord[]>([]);
  const [logs, setLogs] = useState<DbActivityLogRecord[]>([]);
  const [telemetry, setTelemetry] = useState<{
    totalVisits: number;
    uniqueVisitors: number;
    totalClicks: number;
  } | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const tasks: Promise<void>[] = [];

      if (hasPerm('services', 'view')) {
        tasks.push(
          listModuleCollection<DbServiceRecord>('services', 'sortOrder').then((d) =>
            setServicesCount(d.length)
          )
        );
      }
      if (hasPerm('pricing', 'view')) {
        tasks.push(
          listModuleCollection<DbPricingItemRecord>('pricing_packages', 'sortOrder').then((d) =>
            setPackagesCount(d.length)
          )
        );
      }
      if (hasPerm('inquiries', 'view')) {
        tasks.push(
          listModuleCollection<DbInquiryRecord>('inquiries', 'updatedAt').then(setInquiries)
        );
      }
      if (hasPerm('quotations', 'view')) {
        tasks.push(
          listModuleCollection<DbQuotationRecord>('quotations', 'updatedAt').then(setQuotations)
        );
      }
      if (hasPerm('orders', 'view')) {
        tasks.push(listModuleCollection<DbOrderRecord>('orders', 'updatedAt').then(setOrders));
      }
      if (hasPerm('projects', 'view')) {
        tasks.push(listModuleCollection<DbProjectRecord>('projects', 'updatedAt').then(setProjects));
      }
      if (hasPerm('activity_logs', 'view')) {
        tasks.push(
          listModuleCollection<DbActivityLogRecord>('activity_logs', 'createdAt').then((d) =>
            setLogs(d.slice(0, 8))
          )
        );
      }
      tasks.push(
        fetch('/api/analytics/summary')
          .then((r) => (r.ok ? r.json() : null))
          .then((json) => {
            if (json?.kpis) {
              setTelemetry({
                totalVisits: Number(json.kpis.totalVisits || 0),
                uniqueVisitors: Number(json.kpis.uniqueVisitors || 0),
                totalClicks: Number(json.kpis.totalClicks || 0),
              });
            }
          })
          .catch(() => undefined)
      );

      await Promise.all(tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, [hasPerm]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleSeedCatalog = async () => {
    if (!adminProfile || !isSuperAdmin) return;
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      const count = await seedInitialCatalogIfEmpty(adminProfile);
      setNotice(
        count > 0
          ? `Initialized ${count} agency rate-card services, growth packages, website content, and default settings.`
          : 'Agency catalog and default blocks are already initialized.'
      );
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Catalog initialization failed.');
    } finally {
      setSeeding(false);
    }
  };

  const totalOrderRevenue = useMemo(
    () => orders.reduce((acc, o) => acc + (Number(o.totalAmount) || 0), 0),
    [orders]
  );
  const collectedAdvance = useMemo(
    () => orders.reduce((acc, o) => acc + (Number(o.advancePaid) || 0), 0),
    [orders]
  );
  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'new').length,
    [inquiries]
  );

  return (
    <div className="space-y-6">
      <ModuleHeader
        title="Operations Dashboard"
        subtitle="Real-time commercial pipeline, active campaigns, and live storefront telemetry."
        onRefresh={() => void loadDashboard()}
        extraAction={
          isSuperAdmin ? (
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleSeedCatalog()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-[#111418] hover:bg-slate-50 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5 text-[#ff5512]" aria-hidden="true" />
              {seeding ? 'Initializing...' : 'Initialize Catalog'}
            </button>
          ) : null
        }
      />

      <StatusBanner error={error} notice={notice} />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Confirmed Order Volume</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {hasPerm('orders', 'view') ? formatInr(totalOrderRevenue) : 'Restricted'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {hasPerm('orders', 'view')
              ? `${formatInr(collectedAdvance)} collected across ${orders.length} orders`
              : 'Requires Orders view permission'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Inbound Quote Inquiries</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {hasPerm('inquiries', 'view') ? inquiries.length : 'Restricted'}
          </p>
          <p className="mt-1 text-xs text-[#ff5512] font-medium tabular-nums">
            {hasPerm('inquiries', 'view')
              ? `${newInquiriesCount} awaiting first response`
              : 'Requires Inquiries view permission'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Active Projects &amp; Quotes</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {hasPerm('projects', 'view') ? projects.length : '—'} /{' '}
            {hasPerm('quotations', 'view') ? quotations.length : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Delivery sprints / Issued commercial proposals
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Live Site Visits (This Runtime)</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {telemetry ? telemetry.totalVisits.toLocaleString('en-IN') : '0'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {telemetry
              ? `${telemetry.uniqueVisitors} unique visitors · ${telemetry.totalClicks} UI clicks`
              : 'Telemetry collector idle'}
          </p>
        </div>
      </div>

      {/* Storefront Inventory Summary */}
      {(servicesCount !== null || packagesCount !== null) && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111418]">
              Storefront Service &amp; Package Catalog Status
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {servicesCount ?? 0} rate-card deliverables &middot; {packagesCount ?? 0} bundled
              packages &amp; add-ons currently stored in Firestore.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {hasPerm('services', 'view') && (
              <button
                type="button"
                onClick={() => onSelectModule('services')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Open Services <ArrowRight className="w-3 h-3" />
              </button>
            )}
            {hasPerm('pricing', 'view') && (
              <button
                type="button"
                onClick={() => onSelectModule('pricing')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Open Pricing <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Recent Inquiries & Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111418]">Latest Inbound Inquiries</h2>
            {hasPerm('inquiries', 'view') && (
              <button
                type="button"
                onClick={() => onSelectModule('inquiries')}
                className="text-xs font-medium text-[#ff5512] hover:underline cursor-pointer"
              >
                View all
              </button>
            )}
          </div>
          {!hasPerm('inquiries', 'view') ? (
            <div className="p-6 text-xs text-slate-500">
              Inquiries view permission is not assigned to this account.
            </div>
          ) : loading ? (
            <div className="p-6 text-xs text-slate-500">Loading inquiries...</div>
          ) : inquiries.length === 0 ? (
            <div className="p-6 text-xs text-slate-500">
              No inquiries captured yet. Public submissions from /quote appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {inquiries.slice(0, 5).map((inq) => (
                <div key={inq.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#111418] truncate">
                      {inq.contactName} {inq.companyName ? `· ${inq.companyName}` : ''}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {inq.quoteCode || inq.sourceRoute} · {inq.contactEmail}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono font-semibold tabular-nums text-[#111418]">
                      {formatInr(inq.estimatedTotal)}
                    </p>
                    <p className="text-[11px] uppercase font-mono text-slate-500">{inq.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111418]">Recent Audit Trail</h2>
            {hasPerm('activity_logs', 'view') && (
              <button
                type="button"
                onClick={() => onSelectModule('activity_logs')}
                className="text-xs font-medium text-[#ff5512] hover:underline cursor-pointer"
              >
                Full audit log
              </button>
            )}
          </div>
          {!hasPerm('activity_logs', 'view') ? (
            <div className="p-6 text-xs text-slate-500">
              Activity log view permission is not assigned to this account.
            </div>
          ) : loading ? (
            <div className="p-6 text-xs text-slate-500">Loading audit events...</div>
          ) : logs.length === 0 ? (
            <div className="p-6 text-xs text-slate-500">
              No actions recorded yet. Creates, edits, and deletions append immutable entries here.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {logs.map((log) => (
                <div key={log.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-medium text-[#111418]">
                      {log.action}
                    </span>
                    <span className="text-[11px] text-slate-400">{formatTs(log.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">{log.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. SERVICES RATE CARD MODULE
// ---------------------------------------------------------------------------
export function ServicesModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [items, setItems] = useState<DbServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DbServiceRecord | null>(null);

  const [categoryId, setCategoryId] = useState(SERVICE_CATEGORIES[0].id);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('1500');
  const [onwards, setOnwards] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState('10');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listModuleCollection<DbServiceRecord>('services', 'sortOrder');
      setItems(data.reverse());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('services', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('services', 'view')) return <NoViewPermissionCard moduleLabel="Services" />;

  const openNew = () => {
    setEditing(null);
    setCategoryId(SERVICE_CATEGORIES[0].id);
    setName('');
    setPrice('1500');
    setOnwards(false);
    setIsActive(true);
    setSortOrder(String(items.length + 1));
    setModalOpen(true);
  };

  const openEdit = (item: DbServiceRecord) => {
    setEditing(item);
    setCategoryId(item.categoryId);
    setName(item.name);
    setPrice(String(item.price));
    setOnwards(Boolean(item.onwards));
    setIsActive(Boolean(item.isActive));
    setSortOrder(String(item.sortOrder ?? 1));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile) return;
    setError(null);
    setNotice(null);
    const cat = SERVICE_CATEGORIES.find((c) => c.id === categoryId) ?? SERVICE_CATEGORIES[0];
    try {
      await upsertModuleDocument(
        adminProfile,
        'services',
        'services',
        editing?.id ?? null,
        {
          categoryId: cat.id,
          categoryTitle: cat.title,
          name: name.trim().slice(0, 160),
          price: Math.max(0, Number(price) || 0),
          onwards,
          isActive,
          sortOrder: Math.round(Number(sortOrder) || 1),
        },
        `${editing ? 'Updated' : 'Created'} service deliverable "${name.trim()}" (${formatInr(Number(price) || 0)}).`
      );
      setModalOpen(false);
      setNotice(`Saved service "${name.trim()}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save service.');
    }
  };

  const handleDelete = async (item: DbServiceRecord) => {
    if (!adminProfile || !hasPerm('services', 'delete')) return;
    try {
      await deleteModuleDocument(
        adminProfile,
        'services',
        'services',
        item.id,
        `Deleted service deliverable "${item.name}".`
      );
      setNotice(`Deleted "${item.name}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Services Rate Card"
        subtitle="Manage individual digital marketing deliverables synced to /pricing."
        onRefresh={() => void load()}
        onCreate={hasPerm('services', 'create') ? openNew : undefined}
        createLabel="Add Service"
      />
      <StatusBanner error={error} notice={notice} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading services catalog...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">
            No services in Firestore yet. Super Admins can seed the default X.MAX catalog from the
            Dashboard or add deliverables directly.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Service Deliverable</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Rate (INR)</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5 font-medium text-[#111418]">{item.name}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{item.categoryTitle}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#111418]">
                      {formatInr(item.price)}
                      {item.onwards ? '+' : ''}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className={item.isActive ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                        {item.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                      {hasPerm('services', 'edit') && (
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                      )}
                      {hasPerm('services', 'delete') && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-red-200 text-xs text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-semibold text-[#111418]">
                {editing ? 'Edit Service Deliverable' : 'Add Service Deliverable'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Deliverable Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Price (INR)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="flex items-center gap-6 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={onwards} onChange={(e) => setOnwards(e.target.checked)} />
                <span>Show &ldquo;onwards (+)&rdquo;</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                <span>Publicly Active</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold cursor-pointer">Save Service</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. PRICING PACKAGES MODULE
// ---------------------------------------------------------------------------
export function PricingModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [items, setItems] = useState<DbPricingItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DbPricingItemRecord | null>(null);

  const [kind, setKind] = useState<'package' | 'addon'>('package');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('15000');
  const [audience, setAudience] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [featured, setFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listModuleCollection<DbPricingItemRecord>('pricing_packages', 'sortOrder');
      setItems(data.reverse());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load pricing packages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('pricing', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('pricing', 'view')) return <NoViewPermissionCard moduleLabel="Pricing" />;

  const openNew = () => {
    setEditing(null);
    setKind('package');
    setName('');
    setPrice('15000');
    setAudience('');
    setDeliverablesText('');
    setFeatured(false);
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (item: DbPricingItemRecord) => {
    setEditing(item);
    setKind(item.kind);
    setName(item.name);
    setPrice(String(item.price));
    setAudience(item.audience);
    setDeliverablesText((item.deliverables || []).join('\n'));
    setFeatured(Boolean(item.featured));
    setIsActive(Boolean(item.isActive));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile) return;
    setError(null);
    const deliverables = deliverablesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    try {
      await upsertModuleDocument(
        adminProfile,
        'pricing',
        'pricing_packages',
        editing?.id ?? null,
        {
          kind,
          name: name.trim().slice(0, 160),
          price: Math.max(0, Number(price) || 0),
          audience: audience.trim().slice(0, 400),
          deliverables: deliverables.length > 0 ? deliverables : ['Custom scope included'],
          featured,
          isActive,
          sortOrder: editing?.sortOrder ?? items.length + 1,
        },
        `${editing ? 'Updated' : 'Created'} ${kind} "${name.trim()}" (${formatInr(Number(price) || 0)}).`
      );
      setModalOpen(false);
      setNotice(`Saved pricing item "${name.trim()}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save package.');
    }
  };

  const handleDelete = async (item: DbPricingItemRecord) => {
    if (!adminProfile || !hasPerm('pricing', 'delete')) return;
    try {
      await deleteModuleDocument(
        adminProfile,
        'pricing',
        'pricing_packages',
        item.id,
        `Deleted pricing package "${item.name}".`
      );
      setNotice(`Removed "${item.name}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Bundled Packages & Add-ons"
        subtitle="Control commercial growth tiers and add-ons featured on /packages and /terms."
        onRefresh={() => void load()}
        onCreate={hasPerm('pricing', 'create') ? openNew : undefined}
        createLabel="New Package"
      />
      <StatusBanner error={error} notice={notice} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading pricing catalog...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">No bundled packages in Firestore yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Package / Add-on</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Price</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5">
                      <div className="font-medium text-[#111418]">{item.name}</div>
                      <div className="text-xs text-slate-500 line-clamp-1">{item.audience}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 uppercase">
                      {item.kind}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#111418]">
                      {formatInr(item.price)}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className={item.isActive ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                        {item.isActive ? (item.featured ? 'Featured' : 'Active') : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                      {hasPerm('pricing', 'edit') && (
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                      )}
                      {hasPerm('pricing', 'delete') && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-red-200 text-xs text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-semibold text-[#111418]">
                {editing ? 'Edit Pricing Tier' : 'Create Pricing Tier'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as 'package' | 'addon')}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="package">Bundled Package</option>
                  <option value="addon">Commercial Add-on</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Price (INR)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Target Audience / Price Label</label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Deliverables (one per line)</label>
              <textarea
                rows={4}
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                <span>Featured Tier</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                <span>Publicly Active</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold cursor-pointer">Save Pricing</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. CUSTOMERS CRM MODULE
// ---------------------------------------------------------------------------
export function CustomersModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [items, setItems] = useState<DbCustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DbCustomerRecord | null>(null);

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [industry, setIndustry] = useState('');
  const [status, setStatus] = useState<DbCustomerRecord['status']>('active');
  const [notes, setNotes] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listModuleCollection<DbCustomerRecord>('customers'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('customers', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('customers', 'view')) return <NoViewPermissionCard moduleLabel="Customers" />;

  const openNew = () => {
    setEditing(null);
    setFullName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setIndustry('');
    setStatus('active');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (c: DbCustomerRecord) => {
    setEditing(c);
    setFullName(c.fullName);
    setCompanyName(c.companyName);
    setEmail(c.email);
    setPhone(c.phone);
    setIndustry(c.industry);
    setStatus(c.status);
    setNotes(c.notes);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile) return;
    setError(null);
    try {
      await upsertModuleDocument(
        adminProfile,
        'customers',
        'customers',
        editing?.id ?? null,
        {
          fullName: fullName.trim().slice(0, 120),
          companyName: companyName.trim().slice(0, 160),
          email: email.trim().toLowerCase().slice(0, 160),
          phone: phone.trim().slice(0, 40),
          industry: industry.trim().slice(0, 120),
          status,
          notes: notes.trim().slice(0, 1500),
        },
        `${editing ? 'Updated' : 'Created'} customer record for ${fullName.trim()} (${companyName.trim() || email.trim()}).`
      );
      setModalOpen(false);
      setNotice(`Saved customer ${fullName.trim()}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save customer.');
    }
  };

  const handleDelete = async (c: DbCustomerRecord) => {
    if (!adminProfile || !hasPerm('customers', 'delete')) return;
    try {
      await deleteModuleDocument(
        adminProfile,
        'customers',
        'customers',
        c.id,
        `Deleted customer ${c.fullName} (${c.email}).`
      );
      setNotice(`Removed customer ${c.fullName}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Customers CRM"
        subtitle="Manage active retainer brands, agency client contacts, and industry verticals."
        onRefresh={() => void load()}
        onCreate={hasPerm('customers', 'create') ? openNew : undefined}
        createLabel="Add Customer"
      />
      <StatusBanner error={error} notice={notice} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading customers...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">
            No customer records created yet. Add a client or convert an approved inquiry.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Client / Brand</th>
                  <th className="py-2.5 px-4">Contact</th>
                  <th className="py-2.5 px-4">Industry</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5">
                      <div className="font-medium text-[#111418]">{c.fullName}</div>
                      <div className="text-xs text-slate-500">{c.companyName || 'Independent Brand'}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <div>{c.email}</div>
                      <div>{c.phone || '—'}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{c.industry || '—'}</td>
                    <td className="py-3 px-4 text-xs font-mono uppercase">{c.status}</td>
                    <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                      {hasPerm('customers', 'edit') && (
                        <button type="button" onClick={() => openEdit(c)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs hover:bg-slate-100 cursor-pointer">
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                      )}
                      {hasPerm('customers', 'delete') && (
                        <button type="button" onClick={() => void handleDelete(c)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-red-200 text-xs text-red-700 hover:bg-red-50 cursor-pointer">
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-semibold text-[#111418]">{editing ? 'Edit Customer' : 'New Customer'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Brand / Company</label>
                <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone / WhatsApp</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Industry</label>
                <input type="text" value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Account Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as DbCustomerRecord['status'])} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option value="lead">Lead</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold cursor-pointer">Save Customer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. INQUIRIES MODULE (Public Quote Builder Leads + CRM Conversion)
// ---------------------------------------------------------------------------
export function InquiriesModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [items, setItems] = useState<DbInquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listModuleCollection<DbInquiryRecord>('inquiries'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load inquiries.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('inquiries', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('inquiries', 'view')) return <NoViewPermissionCard moduleLabel="Inquiries" />;

  const handleStatusChange = async (inq: DbInquiryRecord, nextStatus: DbInquiryRecord['status']) => {
    if (!adminProfile || !hasPerm('inquiries', 'edit')) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'inquiries',
        'inquiries',
        inq.id,
        {
          contactName: inq.contactName,
          contactEmail: inq.contactEmail,
          contactPhone: inq.contactPhone,
          companyName: inq.companyName,
          sourceRoute: inq.sourceRoute,
          quoteCode: inq.quoteCode,
          estimatedTotal: inq.estimatedTotal,
          message: inq.message,
          status: nextStatus,
        },
        `Marked inquiry from ${inq.contactName} (${inq.quoteCode}) as ${nextStatus}.`
      );
      setNotice(`Inquiry updated to "${nextStatus}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const convertToCustomer = async (inq: DbInquiryRecord) => {
    if (!adminProfile || !hasPerm('customers', 'create')) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'customers',
        'customers',
        null,
        {
          fullName: inq.contactName,
          companyName: inq.companyName || 'Prospect Brand',
          email: inq.contactEmail,
          phone: inq.contactPhone || '',
          industry: 'Digital Marketing Client',
          status: 'lead',
          notes: `Converted from inquiry ${inq.quoteCode}. Est: ${formatInr(inq.estimatedTotal)}`,
        },
        `Converted inquiry ${inq.quoteCode} (${inq.contactName}) into CRM customer.`
      );
      setNotice(`Created CRM customer for ${inq.contactName}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    }
  };

  const handleDelete = async (inq: DbInquiryRecord) => {
    if (!adminProfile || !hasPerm('inquiries', 'delete')) return;
    try {
      await deleteModuleDocument(
        adminProfile,
        'inquiries',
        'inquiries',
        inq.id,
        `Deleted inquiry from ${inq.contactName}.`
      );
      setNotice(`Deleted inquiry ${inq.quoteCode || inq.contactName}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Inbound Inquiries & Leads"
        subtitle="Real-time submissions sent from the public Quote Builder (/quote)."
        onRefresh={() => void load()}
      />
      <StatusBanner error={error} notice={notice} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading inbound inquiries...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">No inquiries submitted yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((inq) => (
              <div key={inq.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#111418]">{inq.contactName}</span>
                    {inq.companyName && <span className="text-xs text-slate-500">({inq.companyName})</span>}
                    {inq.quoteCode && (
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {inq.quoteCode}
                      </span>
                    )}
                    <span className="font-mono text-xs font-semibold text-[#ff5512]">
                      Est. {formatInr(inq.estimatedTotal)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {inq.contactEmail} {inq.contactPhone ? `· ${inq.contactPhone}` : ''} · Received{' '}
                    {formatTs(inq.createdAt)}
                  </p>
                  {inq.message && (
                    <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200/70 rounded-lg p-2.5 mt-1.5 whitespace-pre-wrap">
                      {inq.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {hasPerm('inquiries', 'edit') ? (
                    <select
                      value={inq.status}
                      onChange={(e) => void handleStatusChange(inq, e.target.value as DbInquiryRecord['status'])}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#111418]"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="qualified">Qualified</option>
                      <option value="archived">Archived</option>
                    </select>
                  ) : (
                    <span className="font-mono text-xs uppercase text-slate-600">{inq.status}</span>
                  )}

                  {hasPerm('customers', 'create') && (
                    <button
                      type="button"
                      onClick={() => void convertToCustomer(inq)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      + CRM Client
                    </button>
                  )}

                  {hasPerm('inquiries', 'delete') && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(inq)}
                      className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. QUOTATIONS MODULE (Approval & Order Conversion)
// ---------------------------------------------------------------------------
export function QuotationsModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [items, setItems] = useState<DbQuotationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [quoteNumber, setQuoteNumber] = useState(`XM-${Date.now().toString().slice(-5)}`);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [packageName, setPackageName] = useState('Custom Campaign Scope');
  const [itemsSummary, setItemsSummary] = useState('');
  const [totalAmount, setTotalAmount] = useState('25000');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listModuleCollection<DbQuotationRecord>('quotations'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load quotations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('quotations', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('quotations', 'view')) return <NoViewPermissionCard moduleLabel="Quotations" />;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile) return;
    const total = Math.max(0, Number(totalAmount) || 0);
    try {
      await upsertModuleDocument(
        adminProfile,
        'quotations',
        'quotations',
        null,
        {
          quoteNumber: quoteNumber.trim().slice(0, 40),
          clientName: clientName.trim().slice(0, 120),
          clientEmail: clientEmail.trim().toLowerCase().slice(0, 160),
          companyName: companyName.trim().slice(0, 160),
          packageName: packageName.trim().slice(0, 160),
          itemsSummary: itemsSummary.trim().slice(0, 2000),
          subtotal: total,
          totalAmount: total,
          status: 'draft',
        },
        `Created quotation ${quoteNumber.trim()} for ${clientName.trim()} (${formatInr(total)}).`,
        true
      );
      setModalOpen(false);
      setNotice(`Created quotation ${quoteNumber.trim()}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create quotation.');
    }
  };

  const updateQuoteStatus = async (q: DbQuotationRecord, nextStatus: DbQuotationRecord['status']) => {
    if (!adminProfile || !hasPerm('quotations', 'edit')) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'quotations',
        'quotations',
        q.id,
        {
          quoteNumber: q.quoteNumber,
          clientName: q.clientName,
          clientEmail: q.clientEmail,
          companyName: q.companyName,
          packageName: q.packageName,
          itemsSummary: q.itemsSummary,
          subtotal: q.subtotal,
          totalAmount: q.totalAmount,
          status: nextStatus,
        },
        `Updated quotation ${q.quoteNumber} status to ${nextStatus}.`
      );
      setNotice(`Quotation ${q.quoteNumber} marked ${nextStatus}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const convertToOrder = async (q: DbQuotationRecord) => {
    if (!adminProfile || !hasPerm('orders', 'create')) return;
    const orderNum = `ORD-${q.quoteNumber.replace(/[^A-Z0-9-]/gi, '').slice(0, 16)}`;
    try {
      await upsertModuleDocument(
        adminProfile,
        'orders',
        'orders',
        null,
        {
          orderNumber: orderNum,
          clientName: q.clientName,
          clientEmail: q.clientEmail,
          scopeTitle: q.packageName || 'Digital Marketing Scope',
          totalAmount: Number(q.totalAmount) || 0,
          advancePaid: Math.round((Number(q.totalAmount) || 0) * 0.5),
          paymentStatus: 'partial',
          orderStatus: 'in_progress',
        },
        `Converted quotation ${q.quoteNumber} into active order ${orderNum}.`
      );
      if (hasPerm('quotations', 'edit') && q.status !== 'approved') {
        await updateQuoteStatus(q, 'approved');
      }
      setNotice(`Order ${orderNum} created from quotation ${q.quoteNumber}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order conversion failed.');
    }
  };

  const handleDelete = async (q: DbQuotationRecord) => {
    if (!adminProfile || !hasPerm('quotations', 'delete')) return;
    try {
      await deleteModuleDocument(
        adminProfile,
        'quotations',
        'quotations',
        q.id,
        `Deleted quotation ${q.quoteNumber}.`
      );
      setNotice(`Deleted quotation ${q.quoteNumber}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Quotations & Proposals"
        subtitle="Review public Quote Builder submissions, approve proposals, and convert to Orders."
        onRefresh={() => void load()}
        onCreate={
          hasPerm('quotations', 'create')
            ? () => {
                setQuoteNumber(`XM-${Date.now().toString().slice(-5)}`);
                setModalOpen(true);
              }
            : undefined
        }
        createLabel="New Quotation"
      />
      <StatusBanner error={error} notice={notice} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading quotations...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">No quotations stored yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Quote # &amp; Client</th>
                  <th className="py-2.5 px-4">Scope / Package</th>
                  <th className="py-2.5 px-4">Total</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-5 text-right">Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5">
                      <div className="font-mono text-xs font-semibold text-[#111418]">{q.quoteNumber}</div>
                      <div className="text-sm font-medium text-[#111418]">{q.clientName}</div>
                      <div className="text-xs text-slate-500">{q.clientEmail}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">
                      <div className="font-medium text-slate-800">{q.packageName}</div>
                      <div className="truncate">{q.itemsSummary || 'Standard package deliverables'}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold tabular-nums text-[#111418]">
                      {formatInr(q.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {hasPerm('quotations', 'edit') ? (
                        <select
                          value={q.status}
                          onChange={(e) => void updateQuoteStatus(q, e.target.value as DbQuotationRecord['status'])}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="submitted">Submitted</option>
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="approved">Approved</option>
                          <option value="expired">Expired</option>
                        </select>
                      ) : (
                        <span className="font-mono uppercase">{q.status}</span>
                      )}
                    </td>
                    <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                      {hasPerm('orders', 'create') && (
                        <button
                          type="button"
                          onClick={() => void convertToOrder(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-[#111418] hover:bg-slate-100 cursor-pointer"
                        >
                          Convert to Order <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      {hasPerm('quotations', 'delete') && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(q)}
                          className="inline-flex items-center p-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-semibold text-[#111418]">Create Quotation</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Quote Code</label>
                <input type="text" required value={quoteNumber} onChange={(e) => setQuoteNumber(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Total Amount (INR)</label>
                <input type="number" min="0" required value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Client Name</label>
                <input type="text" required value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Client Email</label>
                <input type="email" required value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Company</label>
                <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Package / Scope Name</label>
                <input type="text" required value={packageName} onChange={(e) => setPackageName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Deliverables Summary</label>
              <textarea rows={3} value={itemsSummary} onChange={(e) => setItemsSummary(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold cursor-pointer">Save Quotation</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. ORDERS MODULE
// ---------------------------------------------------------------------------
export function OrdersModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [items, setItems] = useState<DbOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [orderNumber, setOrderNumber] = useState(`ORD-${Date.now().toString().slice(-5)}`);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [scopeTitle, setScopeTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('30000');
  const [advancePaid, setAdvancePaid] = useState('15000');
  const [paymentStatus, setPaymentStatus] = useState<DbOrderRecord['paymentStatus']>('partial');
  const [orderStatus, setOrderStatus] = useState<DbOrderRecord['orderStatus']>('in_progress');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listModuleCollection<DbOrderRecord>('orders'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('orders', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('orders', 'view')) return <NoViewPermissionCard moduleLabel="Orders" />;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'orders',
        'orders',
        null,
        {
          orderNumber: orderNumber.trim().slice(0, 40),
          clientName: clientName.trim().slice(0, 120),
          clientEmail: clientEmail.trim().toLowerCase().slice(0, 160),
          scopeTitle: scopeTitle.trim().slice(0, 200),
          totalAmount: Math.max(0, Number(totalAmount) || 0),
          advancePaid: Math.max(0, Number(advancePaid) || 0),
          paymentStatus,
          orderStatus,
        },
        `Created commercial order ${orderNumber.trim()} for ${clientName.trim()}.`
      );
      setModalOpen(false);
      setNotice(`Saved order ${orderNumber.trim()}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save order.');
    }
  };

  const launchProject = async (o: DbOrderRecord) => {
    if (!adminProfile || !hasPerm('projects', 'create')) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'projects',
        'projects',
        null,
        {
          title: o.scopeTitle,
          clientName: o.clientName,
          orderNumber: o.orderNumber,
          stage: 'onboarding',
          dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
          notes: `Initialized from order ${o.orderNumber} (${formatInr(o.totalAmount)}).`,
        },
        `Launched project "${o.scopeTitle}" from order ${o.orderNumber}.`
      );
      setNotice(`Project launched for order ${o.orderNumber}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project.');
    }
  };

  const updateOrder = async (
    o: DbOrderRecord,
    patch: { paymentStatus?: DbOrderRecord['paymentStatus']; orderStatus?: DbOrderRecord['orderStatus'] }
  ) => {
    if (!adminProfile || !hasPerm('orders', 'edit')) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'orders',
        'orders',
        o.id,
        {
          orderNumber: o.orderNumber,
          clientName: o.clientName,
          clientEmail: o.clientEmail,
          scopeTitle: o.scopeTitle,
          totalAmount: o.totalAmount,
          advancePaid: o.advancePaid,
          paymentStatus: patch.paymentStatus ?? o.paymentStatus,
          orderStatus: patch.orderStatus ?? o.orderStatus,
        },
        `Updated order ${o.orderNumber} status.`
      );
      setNotice(`Order ${o.orderNumber} updated.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async (o: DbOrderRecord) => {
    if (!adminProfile || !hasPerm('orders', 'delete')) return;
    try {
      await deleteModuleDocument(adminProfile, 'orders', 'orders', o.id, `Deleted order ${o.orderNumber}.`);
      setNotice(`Deleted order ${o.orderNumber}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Commercial Orders & Billing"
        subtitle="Track confirmed campaign orders, advance milestones, and project kickoffs."
        onRefresh={() => void load()}
        onCreate={
          hasPerm('orders', 'create')
            ? () => {
                setOrderNumber(`ORD-${Date.now().toString().slice(-5)}`);
                setModalOpen(true);
              }
            : undefined
        }
        createLabel="New Order"
      />
      <StatusBanner error={error} notice={notice} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading orders...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">No commercial orders yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Order # &amp; Client</th>
                  <th className="py-2.5 px-4">Scope</th>
                  <th className="py-2.5 px-4">Advance / Total</th>
                  <th className="py-2.5 px-4">Payment</th>
                  <th className="py-2.5 px-4">Stage</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5">
                      <div className="font-mono text-xs font-semibold text-[#111418]">{o.orderNumber}</div>
                      <div className="font-medium text-[#111418]">{o.clientName}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{o.scopeTitle}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">
                      <span className="font-semibold text-[#111418]">{formatInr(o.advancePaid)}</span>{' '}
                      <span className="text-slate-400">/ {formatInr(o.totalAmount)}</span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {hasPerm('orders', 'edit') ? (
                        <select
                          value={o.paymentStatus}
                          onChange={(e) => void updateOrder(o, { paymentStatus: e.target.value as DbOrderRecord['paymentStatus'] })}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="pending">Pending</option>
                          <option value="partial">50% Advance</option>
                          <option value="paid">Paid</option>
                        </select>
                      ) : (
                        <span className="font-mono uppercase">{o.paymentStatus}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {hasPerm('orders', 'edit') ? (
                        <select
                          value={o.orderStatus}
                          onChange={(e) => void updateOrder(o, { orderStatus: e.target.value as DbOrderRecord['orderStatus'] })}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      ) : (
                        <span className="font-mono uppercase">{o.orderStatus}</span>
                      )}
                    </td>
                    <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                      {hasPerm('projects', 'create') && (
                        <button type="button" onClick={() => void launchProject(o)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium hover:bg-slate-100 cursor-pointer">
                          Launch Project <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      {hasPerm('orders', 'delete') && (
                        <button type="button" onClick={() => void handleDelete(o)} className="inline-flex items-center p-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-semibold text-[#111418]">Create Commercial Order</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Order Number</label>
                <input type="text" required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Client Name</label>
                <input type="text" required value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Scope Title</label>
              <input type="text" required value={scopeTitle} onChange={(e) => setScopeTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Client Email</label>
                <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Total (INR)</label>
                <input type="number" min="0" required value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Advance Paid</label>
                <input type="number" min="0" required value={advancePaid} onChange={(e) => setAdvancePaid(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Payment Status</label>
                <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as DbOrderRecord['paymentStatus'])} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option value="pending">Pending</option>
                  <option value="partial">Partial (50%)</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Order Status</label>
                <select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value as DbOrderRecord['orderStatus'])} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold cursor-pointer">Save Order</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 8. PROJECTS DELIVERY MODULE
// ---------------------------------------------------------------------------
export function ProjectsModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [items, setItems] = useState<DbProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listModuleCollection<DbProjectRecord>('projects'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('projects', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('projects', 'view')) return <NoViewPermissionCard moduleLabel="Projects" />;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'projects',
        'projects',
        null,
        {
          title: title.trim().slice(0, 200),
          clientName: clientName.trim().slice(0, 160),
          orderNumber: orderNumber.trim().slice(0, 40),
          stage: 'onboarding',
          dueDate: dueDate.trim().slice(0, 40),
          notes: notes.trim().slice(0, 2000),
        },
        `Created campaign delivery project "${title.trim()}".`
      );
      setModalOpen(false);
      setNotice(`Added project "${title.trim()}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project.');
    }
  };

  const updateStage = async (p: DbProjectRecord, stage: DbProjectRecord['stage']) => {
    if (!adminProfile || !hasPerm('projects', 'edit')) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'projects',
        'projects',
        p.id,
        {
          title: p.title,
          clientName: p.clientName,
          orderNumber: p.orderNumber,
          stage,
          dueDate: p.dueDate,
          notes: p.notes,
        },
        `Moved project "${p.title}" to ${stage}.`
      );
      setNotice(`Project "${p.title}" moved to ${stage}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stage update failed.');
    }
  };

  const handleDelete = async (p: DbProjectRecord) => {
    if (!adminProfile || !hasPerm('projects', 'delete')) return;
    try {
      await deleteModuleDocument(adminProfile, 'projects', 'projects', p.id, `Deleted project "${p.title}".`);
      setNotice(`Deleted project "${p.title}".`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Campaign Execution Projects"
        subtitle="Track creative production sprints, ad launches, and delivery due dates."
        onRefresh={() => void load()}
        onCreate={hasPerm('projects', 'create') ? () => setModalOpen(true) : undefined}
        createLabel="New Project"
      />
      <StatusBanner error={error} notice={notice} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading projects...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">No active projects yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Project &amp; Client</th>
                  <th className="py-2.5 px-4">Order Ref</th>
                  <th className="py-2.5 px-4">Target Date</th>
                  <th className="py-2.5 px-4">Delivery Stage</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-5">
                      <div className="font-medium text-[#111418]">{p.title}</div>
                      <div className="text-xs text-slate-500">{p.clientName}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">{p.orderNumber || '—'}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">{p.dueDate || 'TBD'}</td>
                    <td className="py-3 px-4 text-xs">
                      {hasPerm('projects', 'edit') ? (
                        <select
                          value={p.stage}
                          onChange={(e) => void updateStage(p, e.target.value as DbProjectRecord['stage'])}
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="onboarding">Onboarding</option>
                          <option value="production">Production</option>
                          <option value="review">Client Review</option>
                          <option value="launched">Ads Launched</option>
                          <option value="completed">Completed</option>
                        </select>
                      ) : (
                        <span className="font-mono uppercase">{p.stage}</span>
                      )}
                    </td>
                    <td className="py-3 px-5 text-right">
                      {hasPerm('projects', 'delete') && (
                        <button type="button" onClick={() => void handleDelete(p)} className="inline-flex items-center p-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-semibold text-[#111418]">Create Execution Project</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Project Title</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Client Brand</label>
                <input type="text" required value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Order Ref</label>
                <input type="text" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Due Date</label>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Brief &amp; Deliverables</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold cursor-pointer">Save Project</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 9. REPORTS & CSV EXPORTS MODULE
// ---------------------------------------------------------------------------
export function ReportsModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [reports, setReports] = useState<DbReportRecord[]>([]);
  const [liveRevenue, setLiveRevenue] = useState(0);
  const [liveLeadCount, setLiveLeadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [repData, ordData, inqData] = await Promise.all([
        listModuleCollection<DbReportRecord>('reports'),
        hasPerm('orders', 'view') ? listModuleCollection<DbOrderRecord>('orders') : Promise.resolve([]),
        hasPerm('inquiries', 'view') ? listModuleCollection<DbInquiryRecord>('inquiries') : Promise.resolve([]),
      ]);
      setReports(repData);
      setLiveRevenue(ordData.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0));
      setLiveLeadCount(inqData.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, [hasPerm]);

  useEffect(() => {
    if (hasPerm('reports', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('reports', 'view')) return <NoViewPermissionCard moduleLabel="Reports" />;

  const generateSnapshot = async () => {
    if (!adminProfile || !hasPerm('reports', 'create')) return;
    const periodLabel = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    const title = `Commercial Performance Snapshot · ${periodLabel}`;
    try {
      await upsertModuleDocument(
        adminProfile,
        'reports',
        'reports',
        null,
        {
          title,
          periodLabel,
          revenueTotal: liveRevenue,
          leadCount: Math.round(liveLeadCount),
          conversionNotes: `Automated snapshot generated by ${adminProfile.email}.`,
          createdBy: adminProfile.email,
        },
        `Generated financial & lead report snapshot (${formatInr(liveRevenue)}, ${liveLeadCount} leads).`
      );
      setNotice('Saved new report snapshot.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save snapshot.');
    }
  };

  const downloadCsv = () => {
    const header = 'Title,Period,RevenueINR,LeadCount,CreatedBy\n';
    const rows = reports
      .map(
        (r) =>
          `"${r.title.replace(/"/g, '""')}","${r.periodLabel}",${r.revenueTotal},${r.leadCount},"${r.createdBy}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xmax-reports-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Financial & Pipeline Reports"
        subtitle="Persist live revenue & inquiry conversion snapshots and export CSV ledgers."
        onRefresh={() => void load()}
        onCreate={hasPerm('reports', 'create') ? () => void generateSnapshot() : undefined}
        createLabel="Save Live Snapshot"
        extraAction={
          <button
            type="button"
            onClick={downloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        }
      />
      <StatusBanner error={error} notice={notice} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Live Revenue Pipeline (from Orders)</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {formatInr(liveRevenue)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Live Inbound Leads (from Inquiries)</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {liveLeadCount}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading saved reports...</div>
        ) : reports.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">No report snapshots saved yet.</div>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-5">Report Title</th>
                <th className="py-2.5 px-4">Period</th>
                <th className="py-2.5 px-4">Revenue (INR)</th>
                <th className="py-2.5 px-4">Leads</th>
                <th className="py-2.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-5 font-medium text-[#111418]">{r.title}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{r.periodLabel}</td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#111418]">
                    {formatInr(r.revenueTotal)}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-700">{r.leadCount}</td>
                  <td className="py-3 px-5 text-right">
                    {hasPerm('reports', 'delete') && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!adminProfile) return;
                          await deleteModuleDocument(adminProfile, 'reports', 'reports', r.id, `Deleted report "${r.title}".`);
                          await load();
                        }}
                        className="p-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 10. WEBSITE CONTENT & SEO OVERRIDES MODULE
// ---------------------------------------------------------------------------
export function WebsiteContentModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [blocks, setBlocks] = useState<DbWebsiteContentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<DbWebsiteContentRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setBlocks(await listModuleCollection<DbWebsiteContentRecord>('website_content'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load website content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('website_content', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('website_content', 'view')) {
    return <NoViewPermissionCard moduleLabel="Website content" />;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile || !editing) return;
    try {
      await upsertModuleDocument(
        adminProfile,
        'website_content',
        'website_content',
        editing.sectionKey,
        {
          routePath: editing.routePath,
          headline: editing.headline.trim().slice(0, 240),
          subheadline: editing.subheadline.trim().slice(0, 600),
          seoTitle: editing.seoTitle.trim().slice(0, 140),
          seoDescription: editing.seoDescription.trim().slice(0, 320),
          updatedBy: adminProfile.email,
        },
        `Updated public storefront copy & SEO metadata for ${editing.routePath}.`
      );
      setEditing(null);
      setNotice(`Saved copy & SEO block for ${editing.routePath}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save block.');
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Website Content & Page SEO"
        subtitle="Manage public headlines and canonical page metadata across X.MAX routes."
        onRefresh={() => void load()}
        extraAction={
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Inspect Sitemap <ExternalLink className="w-3.5 h-3.5" />
          </a>
        }
      />
      <StatusBanner error={error} notice={notice} />

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading content blocks...
          </div>
        ) : blocks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            No content blocks stored yet. Initialize Catalog on the Dashboard to populate all public
            routes.
          </div>
        ) : (
          blocks.map((blk) => (
            <div key={blk.sectionKey} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {blk.routePath}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{blk.sectionKey}</span>
                </div>
                <h3 className="text-base font-semibold text-[#111418]">{blk.headline}</h3>
                <p className="text-xs text-slate-600">{blk.subheadline}</p>
                <div className="pt-2 text-[11px] text-slate-500">
                  <strong>SEO Title:</strong> {blk.seoTitle}
                </div>
              </div>
              {hasPerm('website_content', 'edit') && (
                <button
                  type="button"
                  onClick={() => setEditing(blk)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit Block
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-semibold text-[#111418]">Edit {editing.routePath}</h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Hero Headline</label>
              <input type="text" required value={editing.headline} onChange={(e) => setEditing({ ...editing, headline: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subheadline</label>
              <textarea rows={2} value={editing.subheadline} onChange={(e) => setEditing({ ...editing, subheadline: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SEO Title Tag</label>
              <input type="text" required value={editing.seoTitle} onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SEO Meta Description</label>
              <textarea rows={2} value={editing.seoDescription} onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold cursor-pointer">Save Content</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 11. ACTIVITY LOGS MODULE (Immutable Audit Trail)
// ---------------------------------------------------------------------------
export function ActivityLogsModulePanel() {
  const { hasPerm } = useAdminAuth();
  const [logs, setLogs] = useState<DbActivityLogRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setLogs(await listModuleCollection<DbActivityLogRecord>('activity_logs', 'createdAt'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load activity logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('activity_logs', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('activity_logs', 'view')) {
    return <NoViewPermissionCard moduleLabel="Activity logs" />;
  }

  const filtered = logs.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.actorEmail.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.moduleKey.toLowerCase().includes(q) ||
      l.summary.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Immutable Activity Audit Logs"
        subtitle="Tamper-resistant chronological audit ledger enforced by append-only Firestore security rules."
        onRefresh={() => void load()}
        extraAction={
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by actor, module or action..."
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#111418] w-60 focus:border-[#111418] focus:outline-none"
          />
        }
      />
      <StatusBanner error={error} notice={null} />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading audit trail...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-sm text-slate-500">No matching activity records.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 font-medium text-slate-500">
                  <th className="py-2.5 px-5">Timestamp</th>
                  <th className="py-2.5 px-4">Operator</th>
                  <th className="py-2.5 px-4">Module</th>
                  <th className="py-2.5 px-4">Action</th>
                  <th className="py-2.5 px-5">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-5 font-mono text-slate-500 whitespace-nowrap">
                      {formatTs(l.createdAt)}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-[#111418]">{l.actorEmail}</div>
                      <div className="text-[11px] font-mono text-slate-400">{l.actorRole}</div>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-700">{l.moduleKey}</td>
                    <td className="py-2.5 px-4 font-mono text-[#111418]">{l.action}</td>
                    <td className="py-2.5 px-5 text-slate-700">{l.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 12. SETTINGS MODULE
// ---------------------------------------------------------------------------
export function SettingsModulePanel() {
  const { adminProfile, hasPerm } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [agencyName, setAgencyName] = useState('X.MAX');
  const [whatsappNumber, setWhatsappNumber] = useState('+91 78290 35362');
  const [contactEmail, setContactEmail] = useState('hydrayashas@gmail.com');
  const [seoBaseTitle, setSeoBaseTitle] = useState('X.MAX — Ideas Into Impact | Performance Digital Marketing Agency');
  const [seoDefaultDescription, setSeoDefaultDescription] = useState(
    'Performance Meta & Google Ads, social ad creatives, high-retention reels, technical SEO, and conversion funnels starting from ₹300.'
  );
  const [requireQuoteApproval, setRequireQuoteApproval] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await listModuleCollection<DbSettingRecord>('settings');
      const pub = rows.find((r) => r.key === 'public_site') || rows[0];
      if (pub) {
        setAgencyName(pub.agencyName);
        setWhatsappNumber(pub.whatsappNumber);
        setContactEmail(pub.contactEmail);
        setSeoBaseTitle(pub.seoBaseTitle);
        setSeoDefaultDescription(pub.seoDefaultDescription);
        setRequireQuoteApproval(Boolean(pub.requireQuoteApproval));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasPerm('settings', 'view')) void load();
  }, [hasPerm, load]);

  if (!hasPerm('settings', 'view')) return <NoViewPermissionCard moduleLabel="Settings" />;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminProfile || !hasPerm('settings', 'edit')) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await upsertModuleDocument(
        adminProfile,
        'settings',
        'settings',
        'public_site',
        {
          agencyName: agencyName.trim().slice(0, 120),
          whatsappNumber: whatsappNumber.trim().slice(0, 30),
          contactEmail: contactEmail.trim().slice(0, 160),
          seoBaseTitle: seoBaseTitle.trim().slice(0, 140),
          seoDefaultDescription: seoDefaultDescription.trim().slice(0, 320),
          requireQuoteApproval,
          isPublic: true,
        },
        'Updated global X.MAX desk contact, SEO baseline, and quotation workflow settings.'
      );
      setNotice('System settings saved to Firestore.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        title="Agency & SEO Settings"
        subtitle="Global brand contact desk, technical SEO defaults, and approval workflow policies."
        onRefresh={() => void load()}
      />
      <StatusBanner error={error} notice={notice} />

      <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-w-3xl">
        {loading ? (
          <p className="text-sm text-slate-500">Loading system settings...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Agency Name</label>
                <input
                  type="text"
                  required
                  disabled={!hasPerm('settings', 'edit')}
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">WhatsApp Desk</label>
                <input
                  type="text"
                  required
                  disabled={!hasPerm('settings', 'edit')}
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Primary Desk Email</label>
                <input
                  type="email"
                  required
                  disabled={!hasPerm('settings', 'edit')}
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Default SEO Title Template</label>
              <input
                type="text"
                required
                disabled={!hasPerm('settings', 'edit')}
                value={seoBaseTitle}
                onChange={(e) => setSeoBaseTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Default Meta Description</label>
              <textarea
                rows={3}
                disabled={!hasPerm('settings', 'edit')}
                value={seoDefaultDescription}
                onChange={(e) => setSeoDefaultDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                disabled={!hasPerm('settings', 'edit')}
                checked={requireQuoteApproval}
                onChange={(e) => setRequireQuoteApproval(e.target.checked)}
              />
              <span>Require manual approval before converting public quotations into confirmed Orders</span>
            </label>

            {hasPerm('settings', 'edit') && (
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            )}
          </>
        )}
      </form>
    </div>
  );
}
