import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADDITIONAL_CHARGES,
  BUNDLED_PACKAGES,
  SERVICE_CATEGORIES,
} from '../data/xmaxCatalogue';
import {
  type AdminInvitationRecord,
  type AdminRole,
  type AdminStatus,
  type AdminUserProfile,
  buildFullSuperAdminPermissions,
  type ModuleKey,
  type PermissionsMap,
  sanitizePermissionsMap,
} from '../types/rbac';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface DbServiceRecord {
  id: string;
  categoryId: string;
  categoryTitle: string;
  name: string;
  price: number;
  onwards: boolean;
  isActive: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface DbPricingItemRecord {
  id: string;
  kind: 'package' | 'addon';
  name: string;
  price: number;
  audience: string;
  deliverables: string[];
  featured: boolean;
  isActive: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface DbCustomerRecord {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  industry: string;
  status: 'lead' | 'active' | 'paused' | 'completed';
  notes: string;
  updatedAt?: unknown;
}

export interface DbInquiryRecord {
  id: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  companyName: string;
  sourceRoute: string;
  quoteCode: string;
  estimatedTotal: number;
  message: string;
  status: 'new' | 'contacted' | 'qualified' | 'archived';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DbQuotationRecord {
  id: string;
  quoteNumber: string;
  clientName: string;
  clientEmail: string;
  companyName: string;
  packageName: string;
  itemsSummary: string;
  subtotal: number;
  totalAmount: number;
  status: 'submitted' | 'draft' | 'sent' | 'approved' | 'expired';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DbOrderRecord {
  id: string;
  orderNumber: string;
  clientName: string;
  clientEmail: string;
  scopeTitle: string;
  totalAmount: number;
  advancePaid: number;
  paymentStatus: 'pending' | 'partial' | 'paid';
  orderStatus: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  updatedAt?: unknown;
}

export interface DbProjectRecord {
  id: string;
  title: string;
  clientName: string;
  orderNumber: string;
  stage: 'onboarding' | 'production' | 'review' | 'launched' | 'completed';
  dueDate: string;
  notes: string;
  updatedAt?: unknown;
}

export interface DbReportRecord {
  id: string;
  title: string;
  periodLabel: string;
  revenueTotal: number;
  leadCount: number;
  conversionNotes: string;
  createdBy: string;
  updatedAt?: unknown;
}

export interface DbWebsiteContentRecord {
  id: string;
  sectionKey: string;
  routePath: string;
  headline: string;
  subheadline: string;
  seoTitle: string;
  seoDescription: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface DbSettingRecord {
  key: string;
  agencyName: string;
  whatsappNumber: string;
  contactEmail: string;
  seoBaseTitle: string;
  seoDefaultDescription: string;
  requireQuoteApproval: boolean;
  isPublic: boolean;
  updatedAt?: unknown;
}

export interface DbActivityLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: AdminRole;
  moduleKey: string;
  action: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

function makeDocId(prefix: string): string {
  const clean = prefix.replace(/[^a-zA-Z0-9_-]/g, '');
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  return `${clean}_${rand}`.slice(0, 80);
}

export async function appendActivityLog(
  actor: AdminUserProfile,
  moduleKey: ModuleKey,
  action: string,
  targetId: string,
  summary: string
): Promise<void> {
  const id = makeDocId('log');
  try {
    await setDoc(doc(db, 'activity_logs', id), {
      actorUid: actor.uid,
      actorEmail: actor.email.slice(0, 160),
      actorRole: actor.role,
      moduleKey: moduleKey.slice(0, 64),
      action: action.slice(0, 64),
      targetId: targetId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128),
      summary: summary.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `activity_logs/${id}`);
  }
}

// --- Seed Initial Agency Catalog & Default Content/Settings (Super Admin only) ---
export async function seedInitialCatalogIfEmpty(actor: AdminUserProfile): Promise<number> {
  if (actor.role !== 'super_admin') {
    throw new Error('Only Super Admins may initialize the agency catalog.');
  }

  let createdCount = 0;
  const batch = writeBatch(db);

  const existingServices = await getDocs(query(collection(db, 'services'), limit(1)));
  if (existingServices.empty) {
    let sort = 1;
    for (const cat of SERVICE_CATEGORIES) {
      for (const item of cat.items) {
        const cleanId = item.id.replace(/[^a-zA-Z0-9_-]/g, '-');
        batch.set(doc(db, 'services', cleanId), {
          id: cleanId,
          categoryId: cat.id,
          categoryTitle: cat.title,
          name: item.name.slice(0, 160),
          price: Number(item.price),
          onwards: Boolean(item.onwards),
          isActive: true,
          sortOrder: sort++,
          updatedAt: serverTimestamp(),
        });
        createdCount++;
      }
    }
  }

  const existingPackages = await getDocs(query(collection(db, 'pricing_packages'), limit(1)));
  if (existingPackages.empty) {
    let sort = 1;
    for (const pkg of BUNDLED_PACKAGES) {
      const cleanId = pkg.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      batch.set(doc(db, 'pricing_packages', cleanId), {
        id: cleanId,
        kind: 'package',
        name: pkg.name.slice(0, 160),
        price: Number(pkg.price),
        audience: pkg.audience.slice(0, 400),
        deliverables: pkg.deliverables.slice(0, 20),
        featured: Boolean(pkg.featured),
        isActive: true,
        sortOrder: sort++,
        updatedAt: serverTimestamp(),
      });
      createdCount++;
    }
    for (const addon of ADDITIONAL_CHARGES) {
      const cleanId = addon.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      batch.set(doc(db, 'pricing_packages', cleanId), {
        id: cleanId,
        kind: 'addon',
        name: addon.name.slice(0, 160),
        price: Number(addon.numericPrice ?? 0),
        audience: addon.priceLabel.slice(0, 400),
        deliverables: [addon.selectable ? 'Selectable add-on' : 'Billed at actuals'],
        featured: false,
        isActive: true,
        sortOrder: sort++,
        updatedAt: serverTimestamp(),
      });
      createdCount++;
    }
  }

  const existingContent = await getDocs(query(collection(db, 'website_content'), limit(1)));
  if (existingContent.empty) {
    const blocks = [
      {
        sectionKey: 'home_hero',
        routePath: '/',
        headline: 'Ideas Into Impact. Built for Digital Growth.',
        subheadline:
          'Performance Meta & Google Ads, scroll-stopping ad creatives, UGC reels, technical SEO, and high-converting landing funnels starting from ₹300.',
        seoTitle: 'X.MAX — Ideas Into Impact | Performance Digital Marketing Agency',
        seoDescription:
          'Full-funnel digital marketing agency: Meta & Google Ads, ad creatives, reels production, technical SEO, and landing funnels starting from ₹300.',
      },
      {
        sectionKey: 'pricing_rate_card',
        routePath: '/pricing',
        headline: 'Digital Marketing Rate Card 2026–27',
        subheadline:
          '40+ modular deliverables engineered for performance campaigns, creative sprints, and full-funnel ROI.',
        seoTitle: 'Digital Marketing Rate Card — X.MAX | Campaign Pricing 2026–27',
        seoDescription:
          'Transparent INR pricing across Social & Ad Creatives, Campaign Brand Identity, Video & Reels Ads, Landing Funnels, Paid Ads & SEO.',
      },
      {
        sectionKey: 'packages_bundles',
        routePath: '/packages',
        headline: 'Turnkey Growth & Paid Acquisition Packages',
        subheadline:
          'Five structured digital marketing launch scopes built for startups, scaling D2C brands, and omnichannel teams.',
        seoTitle: 'Digital Marketing Growth Packages — X.MAX | Turnkey Scopes',
        seoDescription:
          'Compare five structured X.MAX digital marketing packages from Social Launch Kit (₹15,000) to Omnichannel Growth Scale (₹75,000).',
      },
      {
        sectionKey: 'demos_tools',
        routePath: '/demos',
        headline: 'Test Tools — Live Creative & Motion Production Lab',
        subheadline:
          'Inspect live Adobe Photoshop CC static ad compositions and Adobe After Effects CC high-retention reels right in browser.',
        seoTitle: 'Test Tools — X.MAX | Interactive Creative & Reels Production Showcase',
        seoDescription:
          'Test real X.MAX ad creatives in interactive Photoshop and After Effects studio simulators before booking your campaign.',
      },
    ];
    for (const blk of blocks) {
      batch.set(doc(db, 'website_content', blk.sectionKey), {
        ...blk,
        updatedBy: actor.email,
        updatedAt: serverTimestamp(),
      });
      createdCount++;
    }
  }

  const publicSettingRef = doc(db, 'settings', 'public_site');
  const publicSettingSnap = await getDoc(publicSettingRef);
  if (!publicSettingSnap.exists()) {
    batch.set(publicSettingRef, {
      key: 'public_site',
      agencyName: 'X.MAX',
      whatsappNumber: '+91 78290 35362',
      contactEmail: actor.email,
      seoBaseTitle: 'X.MAX — Ideas Into Impact | Performance Digital Marketing Agency',
      seoDefaultDescription:
        'Performance Meta & Google Ads, social ad creatives, high-retention reels, technical SEO, and conversion funnels starting from ₹300.',
      requireQuoteApproval: true,
      isPublic: true,
      updatedAt: serverTimestamp(),
    });
    createdCount++;
  }

  if (createdCount > 0) {
    await batch.commit();
    await appendActivityLog(
      actor,
      'dashboard',
      'seed_catalog',
      'catalog_init',
      `Initialized ${createdCount} agency catalog, website content, and default settings records.`
    );
  }
  return createdCount;
}

// --- Public Quote & Inquiry Submission (No Auth Required) ---
export async function submitPublicQuoteAndInquiry(payload: {
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  companyName: string;
  packageName: string;
  itemsSummary: string;
  subtotal: number;
  totalAmount: number;
  quoteCode: string;
  message: string;
  sourceRoute: string;
}): Promise<{ inquiryId: string; quoteId: string }> {
  const inquiryId = makeDocId('inq');
  const quoteId = makeDocId('qt');
  const batch = writeBatch(db);

  batch.set(doc(db, 'inquiries', inquiryId), {
    contactName: payload.contactName.trim().slice(0, 120),
    contactEmail: payload.contactEmail.trim().slice(0, 160),
    contactPhone: payload.contactPhone.trim().slice(0, 40),
    companyName: payload.companyName.trim().slice(0, 160),
    sourceRoute: payload.sourceRoute.slice(0, 80),
    quoteCode: payload.quoteCode.slice(0, 40),
    estimatedTotal: Math.max(0, Number(payload.totalAmount) || 0),
    message: payload.message.trim().slice(0, 3000),
    status: 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'quotations', quoteId), {
    quoteNumber: payload.quoteCode.slice(0, 40),
    clientName: payload.contactName.trim().slice(0, 120),
    clientEmail: payload.contactEmail.trim().slice(0, 160),
    companyName: payload.companyName.trim().slice(0, 160),
    packageName: payload.packageName.slice(0, 160),
    itemsSummary: payload.itemsSummary.slice(0, 2000),
    subtotal: Math.max(0, Number(payload.subtotal) || 0),
    totalAmount: Math.max(0, Number(payload.totalAmount) || 0),
    status: 'submitted',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return { inquiryId, quoteId };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'inquiries_quotations_batch');
  }
}

// --- Admin Management & Multi-Super-Admin Operations (Super Admin Only) ---
export async function listAdminUsers(): Promise<AdminUserProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'admin_users'));
    return snap.docs
      .map((d) => d.data() as AdminUserProfile)
      .sort((a, b) => (a.role === 'super_admin' ? -1 : 1) - (b.role === 'super_admin' ? -1 : 1));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_users');
  }
}

export async function listAdminInvitations(): Promise<AdminInvitationRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'admin_invitations'));
    return snap.docs.map((d) => d.data() as AdminInvitationRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_invitations');
  }
}

export async function createAdminInvitation(
  actor: AdminUserProfile,
  params: {
    email: string;
    targetRole: AdminRole;
    presetPermissions: PermissionsMap;
    tokenHash: string;
    expiresInHours?: number;
  }
): Promise<AdminInvitationRecord> {
  if (actor.role !== 'super_admin') {
    throw new Error('Only Super Admins can create administrator invitations.');
  }

  const cleanEmail = params.email.trim().toLowerCase().slice(0, 160);
  const cleanHash = params.tokenHash.replace(/[^a-zA-Z0-9_-]/g, '');
  const hours = params.expiresInHours ?? 72;
  const expiresDate = new Date(Date.now() + hours * 3600 * 1000);
  const cleanPerms = sanitizePermissionsMap(params.presetPermissions, params.targetRole);

  const record: AdminInvitationRecord = {
    tokenHash: cleanHash,
    email: cleanEmail,
    targetRole: params.targetRole,
    presetPermissions: cleanPerms,
    invitedByUid: actor.uid,
    invitedByEmail: actor.email,
    status: 'pending',
    expiresAt: Timestamp.fromDate(expiresDate),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'admin_invitations', cleanHash), record);
    await appendActivityLog(
      actor,
      'admin_management',
      'create_invite',
      cleanHash,
      `Created ${params.targetRole} invitation for ${cleanEmail} (expires in ${hours}h).`
    );
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `admin_invitations/${cleanHash}`);
  }
}

export async function revokeAdminInvitation(
  actor: AdminUserProfile,
  tokenHash: string,
  email: string
): Promise<void> {
  if (actor.role !== 'super_admin') {
    throw new Error('Only Super Admins can revoke invitations.');
  }
  try {
    await setDoc(
      doc(db, 'admin_invitations', tokenHash),
      { status: 'revoked' },
      { merge: true }
    );
    await appendActivityLog(
      actor,
      'admin_management',
      'revoke_invite',
      tokenHash,
      `Revoked invitation for ${email}.`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `admin_invitations/${tokenHash}`);
  }
}

export async function claimAdminInvite(params: {
  tokenHash: string;
  uid: string;
  email: string;
  fullName: string;
}): Promise<AdminUserProfile> {
  const cleanHash = params.tokenHash.replace(/[^a-zA-Z0-9_-]/g, '');
  const inviteRef = doc(db, 'admin_invitations', cleanHash);
  const userRef = doc(db, 'admin_users', params.uid);
  const govRef = doc(db, 'system_governance', 'super_admin_registry');

  try {
    const profile = await runTransaction(db, async (tx) => {
      const invSnap = await tx.get(inviteRef);
      if (!invSnap.exists()) {
        throw new Error('Invitation link is invalid or was removed.');
      }
      const inv = invSnap.data() as AdminInvitationRecord;
      if (inv.status !== 'pending') {
        throw new Error(`Invitation has already been ${inv.status}.`);
      }
      const exp = inv.expiresAt as Timestamp;
      if (exp && typeof exp.toMillis === 'function' && exp.toMillis() <= Date.now()) {
        throw new Error('Invitation link has expired.');
      }
      if (inv.email.trim().toLowerCase() !== params.email.trim().toLowerCase()) {
        throw new Error(`Signed-in Google account (${params.email}) does not match invited email (${inv.email}).`);
      }

      const targetRole = inv.targetRole;
      const newProfile: AdminUserProfile = {
        uid: params.uid,
        email: inv.email.trim().toLowerCase(),
        fullName: (params.fullName || inv.email.split('@')[0]).slice(0, 120),
        role: targetRole,
        status: 'active',
        permissions: sanitizePermissionsMap(inv.presetPermissions, targetRole),
        invitedBy: cleanHash,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (targetRole === 'super_admin') {
        const govSnap = await tx.get(govRef);
        const existingUids: Record<string, boolean> = govSnap.exists()
          ? { ...(govSnap.data().activeUids || {}) }
          : {};
        existingUids[params.uid] = true;
        tx.update(govRef, {
          activeUids: existingUids,
          activeCount: Object.keys(existingUids).length,
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(inviteRef, { status: 'accepted' });
      tx.set(userRef, newProfile);
      return newProfile;
    });

    await appendActivityLog(
      profile,
      'admin_management',
      'accept_invite',
      params.uid,
      `${profile.email} accepted ${profile.role} invitation.`
    );
    return profile;
  } catch (err) {
    if (err instanceof Error && !err.message.startsWith('{')) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `admin_invitations/${cleanHash}`);
  }
}

export async function updateAdminUserRoleAndPermissions(
  actor: AdminUserProfile,
  targetUid: string,
  updates: {
    fullName?: string;
    role: AdminRole;
    status: AdminStatus;
    permissions: PermissionsMap;
  }
): Promise<void> {
  if (actor.role !== 'super_admin' || actor.status !== 'active') {
    throw new Error('Only active Super Admins can modify administrator roles or permissions.');
  }

  const targetRef = doc(db, 'admin_users', targetUid);
  const govRef = doc(db, 'system_governance', 'super_admin_registry');
  let targetEmail = targetUid;

  try {
    await runTransaction(db, async (tx) => {
      const targetSnap = await tx.get(targetRef);
      if (!targetSnap.exists()) {
        throw new Error('Administrator account not found.');
      }
      const existing = targetSnap.data() as AdminUserProfile;
      targetEmail = existing.email;

      const govSnap = await tx.get(govRef);
      const activeUids: Record<string, boolean> = govSnap.exists()
        ? { ...(govSnap.data().activeUids || {}) }
        : { [actor.uid]: true };

      const willBeActiveSuperAdmin = updates.role === 'super_admin' && updates.status === 'active';
      if (willBeActiveSuperAdmin) {
        activeUids[targetUid] = true;
      } else {
        delete activeUids[targetUid];
      }

      if (Object.keys(activeUids).length < 1) {
        throw new Error(
          'Protected Action: Cannot demote or deactivate the last active Super Admin.'
        );
      }

      const sanitizedPerms =
        updates.role === 'super_admin'
          ? buildFullSuperAdminPermissions()
          : sanitizePermissionsMap(updates.permissions, 'admin');

      tx.set(govRef, {
        activeUids,
        activeCount: Object.keys(activeUids).length,
        updatedAt: serverTimestamp(),
      });

      tx.update(targetRef, {
        fullName: (updates.fullName ?? existing.fullName).slice(0, 120),
        role: updates.role,
        status: updates.status,
        permissions: sanitizedPerms,
        updatedAt: serverTimestamp(),
      });
    });

    await appendActivityLog(
      actor,
      'admin_management',
      'update_admin_access',
      targetUid,
      `Updated ${targetEmail} (${updates.role} · ${updates.status}).`
    );
  } catch (err) {
    if (err instanceof Error && !err.message.startsWith('{')) {
      throw err;
    }
    handleFirestoreError(err, OperationType.UPDATE, `admin_users/${targetUid}`);
  }
}

export async function removeAdminAccount(
  actor: AdminUserProfile,
  targetUid: string
): Promise<void> {
  if (actor.role !== 'super_admin') {
    throw new Error('Only Super Admins can remove administrator accounts.');
  }

  const targetRef = doc(db, 'admin_users', targetUid);
  const govRef = doc(db, 'system_governance', 'super_admin_registry');
  let targetEmail = targetUid;

  try {
    await runTransaction(db, async (tx) => {
      const targetSnap = await tx.get(targetRef);
      if (!targetSnap.exists()) return;
      const existing = targetSnap.data() as AdminUserProfile;
      targetEmail = existing.email;

      const govSnap = await tx.get(govRef);
      const activeUids: Record<string, boolean> = govSnap.exists()
        ? { ...(govSnap.data().activeUids || {}) }
        : { [actor.uid]: true };

      delete activeUids[targetUid];
      if (Object.keys(activeUids).length < 1) {
        throw new Error('Protected Action: Cannot remove the last active Super Admin.');
      }

      tx.set(govRef, {
        activeUids,
        activeCount: Object.keys(activeUids).length,
        updatedAt: serverTimestamp(),
      });
      tx.delete(targetRef);
    });

    await appendActivityLog(
      actor,
      'admin_management',
      'delete_admin',
      targetUid,
      `Removed administrator account ${targetEmail}.`
    );
  } catch (err) {
    if (err instanceof Error && !err.message.startsWith('{')) {
      throw err;
    }
    handleFirestoreError(err, OperationType.DELETE, `admin_users/${targetUid}`);
  }
}

// --- Generic Module CRUD Helpers (With Activity Audit Logging) ---
export async function listModuleCollection<T>(
  collectionName: string,
  orderField = 'updatedAt'
): Promise<Array<T & { id: string }>> {
  try {
    const q = query(collection(db, collectionName), orderBy(orderField, 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionName);
  }
}

export async function listPublicActiveServices(): Promise<DbServiceRecord[]> {
  try {
    const q = query(collection(db, 'services'), where('isActive', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as DbServiceRecord)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch {
    return [];
  }
}

export async function listPublicActivePackages(): Promise<DbPricingItemRecord[]> {
  try {
    const q = query(collection(db, 'pricing_packages'), where('isActive', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as DbPricingItemRecord)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch {
    return [];
  }
}

export async function listPublicWebsiteContent(): Promise<DbWebsiteContentRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'website_content'));
    return snap.docs.map((d) => ({ ...(d.data() as DbWebsiteContentRecord), id: d.id }));
  } catch {
    return [];
  }
}

export async function upsertModuleDocument(
  actor: AdminUserProfile,
  moduleKey: ModuleKey,
  collectionName: string,
  docId: string | null,
  payload: Record<string, unknown>,
  auditSummary: string,
  includeCreatedAt = false
): Promise<string> {
  const id = docId ? docId.replace(/[^a-zA-Z0-9_-]/g, '-') : makeDocId(collectionName.slice(0, 4));
  const action = docId ? 'update' : 'create';
  try {
    const cleanPayload = { ...payload };
    delete cleanPayload.id;
    const dataToWrite: Record<string, unknown> = {
      ...cleanPayload,
      updatedAt: serverTimestamp(),
    };
    if (collectionName === 'services' || collectionName === 'pricing_packages') {
      dataToWrite.id = id;
    } else if (collectionName === 'website_content') {
      dataToWrite.sectionKey = id;
    } else if (collectionName === 'settings') {
      dataToWrite.key = id;
    }
    if (!docId && includeCreatedAt) {
      dataToWrite.createdAt = serverTimestamp();
    }
    await setDoc(doc(db, collectionName, id), dataToWrite, { merge: Boolean(docId) });
    await appendActivityLog(actor, moduleKey, `${action}_${moduleKey}`, id, auditSummary);
    return id;
  } catch (err) {
    handleFirestoreError(err, docId ? OperationType.UPDATE : OperationType.CREATE, `${collectionName}/${id}`);
  }
}

export async function deleteModuleDocument(
  actor: AdminUserProfile,
  moduleKey: ModuleKey,
  collectionName: string,
  docId: string,
  auditSummary: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    await appendActivityLog(actor, moduleKey, `delete_${moduleKey}`, docId, auditSummary);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${collectionName}/${docId}`);
  }
}
