'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/src/lib/auth-context';
import {
  createAdminInvitation,
  listAdminInvitations,
  listAdminUsers,
  removeAdminAccount,
  revokeAdminInvitation,
  updateAdminUserRoleAndPermissions,
} from '@/src/lib/xmax-db';
import {
  ADMIN_MODULES,
  type AdminInvitationRecord,
  type AdminRole,
  type AdminStatus,
  type AdminUserProfile,
  buildEmptyPermissions,
  buildFullSuperAdminPermissions,
  type ModuleKey,
  type PermissionAction,
  type PermissionsMap,
  sanitizePermissionsMap,
} from '@/src/types/rbac';

const PERM_ACTIONS: Array<{ key: PermissionAction; label: string }> = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
];

export function AdminManagementPanel() {
  const { adminProfile, getIdToken, refreshProfile } = useAdminAuth();
  const [admins, setAdmins] = useState<AdminUserProfile[]>([]);
  const [invites, setInvites] = useState<AdminInvitationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Invite drawer state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminRole>('admin');
  const [invitePerms, setInvitePerms] = useState<PermissionsMap>(buildEmptyPermissions());
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Edit user drawer state
  const [editingAdmin, setEditingAdmin] = useState<AdminUserProfile | null>(null);
  const [editRole, setEditRole] = useState<AdminRole>('admin');
  const [editStatus, setEditStatus] = useState<AdminStatus>('active');
  const [editFullName, setEditFullName] = useState('');
  const [editPerms, setEditPerms] = useState<PermissionsMap>(buildEmptyPermissions());

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersData, invitesData] = await Promise.all([
        listAdminUsers(),
        listAdminInvitations(),
      ]);
      setAdmins(usersData);
      setInvites(invitesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load administrators.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  const activeSuperAdminCount = useMemo(
    () => admins.filter((a) => a.role === 'super_admin' && a.status === 'active').length,
    [admins]
  );

  if (!adminProfile || adminProfile.role !== 'super_admin') {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Restricted: Admin management is available exclusively to active Super Admin accounts.
      </div>
    );
  }

  const handleToggleInvitePerm = (modKey: ModuleKey, action: PermissionAction) => {
    if (modKey === 'admin_management') return;
    setInvitePerms((prev) => {
      const next = { ...prev, [modKey]: { ...prev[modKey] } };
      next[modKey][action] = !next[modKey][action];
      if (action !== 'view' && next[modKey][action]) {
        next[modKey].view = true;
      }
      if (action === 'view' && !next[modKey].view) {
        next[modKey].create = false;
        next[modKey].edit = false;
        next[modKey].delete = false;
      }
      return next;
    });
  };

  const handleToggleEditPerm = (modKey: ModuleKey, action: PermissionAction) => {
    if (modKey === 'admin_management') return;
    setEditPerms((prev) => {
      const next = { ...prev, [modKey]: { ...prev[modKey] } };
      next[modKey][action] = !next[modKey][action];
      if (action !== 'view' && next[modKey][action]) {
        next[modKey].view = true;
      }
      if (action === 'view' && !next[modKey].view) {
        next[modKey].create = false;
        next[modKey].edit = false;
        next[modKey].delete = false;
      }
      return next;
    });
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const cleanEmail = inviteEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid collaborator Google email address.');
      return;
    }

    setSubmitting(true);
    try {
      const idToken = await getIdToken();
      if (!idToken) throw new Error('Authentication session expired. Please sign in again.');

      const tokenResp = await fetch('/api/invite/token', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!tokenResp.ok) {
        throw new Error('Failed to generate cryptographic invitation token.');
      }
      const { rawToken, tokenHash } = (await tokenResp.json()) as {
        rawToken: string;
        tokenHash: string;
      };

      const finalPerms =
        inviteRole === 'super_admin'
          ? buildFullSuperAdminPermissions()
          : sanitizePermissionsMap(invitePerms, 'admin');

      await createAdminInvitation(adminProfile, {
        email: cleanEmail,
        targetRole: inviteRole,
        presetPermissions: finalPerms,
        tokenHash,
        expiresInHours: 72,
      });

      const inviteUrl = `${window.location.origin}/admin/accept-invite?token=${encodeURIComponent(
        rawToken
      )}`;
      setGeneratedInviteUrl(inviteUrl);
      setNotice(`Invitation created for ${cleanEmail}. Share the single-use invite link below.`);
      await loadDirectory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyInviteLink = async () => {
    if (!generatedInviteUrl) return;
    try {
      await navigator.clipboard.writeText(generatedInviteUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const openEditAdmin = (target: AdminUserProfile) => {
    setEditingAdmin(target);
    setEditFullName(target.fullName);
    setEditRole(target.role);
    setEditStatus(target.status);
    setEditPerms(
      target.role === 'super_admin'
        ? buildFullSuperAdminPermissions()
        : sanitizePermissionsMap(target.permissions, 'admin')
    );
    setError(null);
    setNotice(null);
  };

  const handleSaveAdminUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;
    setError(null);
    setNotice(null);

    const isLastActiveSA =
      editingAdmin.role === 'super_admin' &&
      editingAdmin.status === 'active' &&
      activeSuperAdminCount <= 1 &&
      (editRole !== 'super_admin' || editStatus !== 'active');

    if (isLastActiveSA) {
      setError(
        'Last Super Admin Guard: You cannot demote or deactivate the only remaining active Super Admin.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await updateAdminUserRoleAndPermissions(adminProfile, editingAdmin.uid, {
        fullName: editFullName,
        role: editRole,
        status: editStatus,
        permissions: editPerms,
      });
      setNotice(`Updated permissions and role for ${editingAdmin.email}.`);
      setEditingAdmin(null);
      await loadDirectory();
      if (editingAdmin.uid === adminProfile.uid) {
        await refreshProfile();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update rejected.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAdmin = async (target: AdminUserProfile) => {
    if (
      target.role === 'super_admin' &&
      target.status === 'active' &&
      activeSuperAdminCount <= 1
    ) {
      setError('Protected Action: Cannot remove the last active Super Admin.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await removeAdminAccount(adminProfile, target.uid);
      setNotice(`Removed administrator ${target.email}.`);
      await loadDirectory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove administrator.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Governance Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111418]">
            Administrator Governance &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage multiple Super Admins, issue expiring single-use invite links, and assign strict
            module-level permissions.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadDirectory()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setInviteOpen(true);
              setGeneratedInviteUrl(null);
              setInviteEmail('');
              setInviteRole('admin');
              setInvitePerms(buildEmptyPermissions());
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ff5512] text-white text-xs font-semibold hover:bg-[#e5480c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            Invite Administrator
          </button>
        </div>
      </div>

      {/* Safeguard & Status Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Active Super Admins</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {activeSuperAdminCount}
          </p>
          <p className="mt-1 text-xs text-emerald-700 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Last-Super-Admin lock active
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Scoped Admin Accounts</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {admins.filter((a) => a.role === 'admin').length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Self-permission edits locked by DB</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Pending Invitations</p>
          <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-[#111418]">
            {invites.filter((i) => i.status === 'pending').length}
          </p>
          <p className="mt-1 text-xs text-slate-500">72-hour hashed invite tokens</p>
        </div>
      </div>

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

      {/* Administrators Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#111418]">Authorized Team Accounts</h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {admins.length} accounts
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading administrator directory...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Administrator</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Module Scope</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((u) => {
                  const grantedCount =
                    u.role === 'super_admin'
                      ? ADMIN_MODULES.length
                      : ADMIN_MODULES.filter((m) => u.permissions?.[m.key]?.view).length;
                  const isLastSA =
                    u.role === 'super_admin' &&
                    u.status === 'active' &&
                    activeSuperAdminCount <= 1;

                  return (
                    <tr key={u.uid} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-5">
                        <div className="font-medium text-[#111418]">{u.fullName}</div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs">
                        {u.role === 'super_admin' ? (
                          <span className="text-[#111418] font-semibold">Super Admin</span>
                        ) : (
                          <span className="text-slate-600">Scoped Admin</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium">
                        {u.status === 'active' && (
                          <span className="text-emerald-700">Active</span>
                        )}
                        {u.status === 'suspended' && (
                          <span className="text-amber-700">Suspended</span>
                        )}
                        {u.status === 'revoked' && (
                          <span className="text-red-700">Revoked</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-600">
                        {grantedCount} / {ADMIN_MODULES.length} modules
                      </td>
                      <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditAdmin(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3" aria-hidden="true" />
                          Manage Access
                        </button>
                        <button
                          type="button"
                          disabled={isLastSA || submitting}
                          title={
                            isLastSA
                              ? 'Cannot remove the last active Super Admin'
                              : 'Remove administrator'
                          }
                          onClick={() => void handleDeleteAdmin(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pending & Historical Invitations */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#111418]">Issued Invitations</h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {invites.length} records
          </span>
        </div>

        {invites.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">
            No administrator invitations issued yet. Use Invite Administrator above to generate a
            single-use invite link.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">Invited Email</th>
                  <th className="py-2.5 px-4">Target Role</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Invited By</th>
                  <th className="py-2.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invites.map((inv) => (
                  <tr key={inv.tokenHash}>
                    <td className="py-2.5 px-5 font-medium text-[#111418]">{inv.email}</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-700">
                      {inv.targetRole === 'super_admin' ? 'Super Admin' : 'Scoped Admin'}
                    </td>
                    <td className="py-2.5 px-4 text-xs font-medium">
                      {inv.status === 'pending' && <span className="text-amber-700">Pending</span>}
                      {inv.status === 'accepted' && (
                        <span className="text-emerald-700">Accepted</span>
                      )}
                      {inv.status === 'revoked' && <span className="text-red-700">Revoked</span>}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-500">{inv.invitedByEmail}</td>
                    <td className="py-2.5 px-5 text-right">
                      {inv.status === 'pending' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await revokeAdminInvitation(adminProfile, inv.tokenHash, inv.email);
                            await loadDirectory();
                          }}
                          className="px-2.5 py-1 rounded-md border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          Revoke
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

      {/* Invite Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#111418]">
                  Invite New Administrator
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  No public signups allowed. Invitees must sign in with the exact Google email
                  specified below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {generatedInviteUrl ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  Invitation generated cleanly for <strong>{inviteEmail}</strong>. Share this
                  one-time onboarding URL directly with them:
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedInviteUrl}
                    className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyInviteLink()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-medium hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedUrl ? 'Copied' : 'Copy Link'}
                  </button>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setInviteOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateInvite} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Collaborator Google Email
                    </label>
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="partner@agency.com"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#111418] focus:border-[#111418] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Assigned Role
                    </label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as AdminRole)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#111418] bg-white focus:border-[#111418] focus:outline-none"
                    >
                      <option value="admin">Scoped Admin (Module Permissions)</option>
                      <option value="super_admin">Super Admin (Full Unrestricted Access)</option>
                    </select>
                  </div>
                </div>

                {inviteRole === 'super_admin' ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    Super Admins automatically receive full read/write/delete access across all 13
                    modules, permission management, and system settings.
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                      Assign Individual Module Permissions
                    </div>
                    <div className="divide-y divide-slate-100 max-h-[320px] overflow-y-auto">
                      {ADMIN_MODULES.map((mod) => {
                        const locked = mod.key === 'admin_management';
                        const row = invitePerms[mod.key];
                        return (
                          <div
                            key={mod.key}
                            className={`px-4 py-2.5 flex items-center justify-between gap-4 text-xs ${
                              locked ? 'bg-slate-50/70 opacity-60' : ''
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-medium text-[#111418] flex items-center gap-1.5">
                                <span>{mod.label}</span>
                                {locked && <Lock className="w-3 h-3 text-slate-400" />}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {locked ? 'Super Admin exclusive module' : mod.description}
                              </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              {PERM_ACTIONS.map((act) => (
                                <label
                                  key={act.key}
                                  className="inline-flex items-center gap-1 cursor-pointer select-none"
                                >
                                  <input
                                    type="checkbox"
                                    disabled={locked}
                                    checked={row[act.key]}
                                    onChange={() => handleToggleInvitePerm(mod.key, act.key)}
                                    className="rounded border-slate-300 text-[#ff5512] focus:ring-[#ff5512]"
                                  />
                                  <span className="text-[11px] text-slate-700">{act.label}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setInviteOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ff5512] text-white text-xs font-semibold hover:bg-[#e5480c] disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    {submitting ? 'Generating...' : 'Generate Invite Link'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Edit Role & Permission Matrix Modal */}
      {editingAdmin && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#111418]">
                  Manage Permissions · {editingAdmin.email}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Updates are written atomically to Firestore and enforced by database security rules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingAdmin(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminUpdate} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#111418]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Role</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as AdminRole)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#111418] bg-white"
                  >
                    <option value="admin">Scoped Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as AdminStatus)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#111418] bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                    <option value="revoked">Revoked</option>
                  </select>
                </div>
              </div>

              {editRole === 'super_admin' ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                  Super Admin status grants unrestricted access across all 13 modules and Governance.
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    Module Access Matrix
                  </div>
                  <div className="divide-y divide-slate-100 max-h-[320px] overflow-y-auto">
                    {ADMIN_MODULES.map((mod) => {
                      const locked = mod.key === 'admin_management';
                      const row = editPerms[mod.key];
                      return (
                        <div
                          key={mod.key}
                          className={`px-4 py-2.5 flex items-center justify-between gap-4 text-xs ${
                            locked ? 'bg-slate-50/70 opacity-60' : ''
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[#111418] flex items-center gap-1.5">
                              <span>{mod.label}</span>
                              {locked && <Lock className="w-3 h-3 text-slate-400" />}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {PERM_ACTIONS.map((act) => (
                              <label
                                key={act.key}
                                className="inline-flex items-center gap-1 cursor-pointer select-none"
                              >
                                <input
                                  type="checkbox"
                                  disabled={locked}
                                  checked={row[act.key]}
                                  onChange={() => handleToggleEditPerm(mod.key, act.key)}
                                  className="rounded border-slate-300 text-[#ff5512]"
                                />
                                <span className="text-[11px] text-slate-700">{act.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingAdmin(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-[#111418] text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
