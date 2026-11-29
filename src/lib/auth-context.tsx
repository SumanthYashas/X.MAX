'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from './firebase';
import {
  type AdminUserProfile,
  BOOTSTRAP_SUPER_ADMIN_EMAIL,
  buildFullSuperAdminPermissions,
  canAccessModule,
  type ModuleKey,
  type PermissionAction,
} from '../types/rbac';

interface AuthContextValue {
  firebaseUser: User | null;
  adminProfile: AdminUserProfile | null;
  authLoading: boolean;
  authError: string | null;
  serverVerified: boolean;
  isAuthorizedStaff: boolean;
  isSuperAdmin: boolean;
  signInWithGoogle: () => Promise<AdminUserProfile | null>;
  signOutAdmin: () => Promise<void>;
  refreshProfile: () => Promise<AdminUserProfile | null>;
  getIdToken: () => Promise<string | null>;
  hasPerm: (moduleKey: ModuleKey, action?: PermissionAction) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function bootstrapOrFetchAdminProfile(user: User): Promise<AdminUserProfile | null> {
  if (!user.emailVerified || !user.email) {
    return null;
  }

  const normalizedEmail = user.email.trim().toLowerCase();
  const userDocRef = doc(db, 'admin_users', user.uid);

  let snap;
  try {
    snap = await getDoc(userDocRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `admin_users/${user.uid}`);
  }

  if (snap.exists()) {
    const data = snap.data() as AdminUserProfile;
    return data;
  }

  // Secure initial Super Admin bootstrap strictly for the verified owner email
  if (normalizedEmail === BOOTSTRAP_SUPER_ADMIN_EMAIL.toLowerCase()) {
    const profile: AdminUserProfile = {
      uid: user.uid,
      email: normalizedEmail,
      fullName: user.displayName || 'X.MAX Primary Super Admin',
      role: 'super_admin',
      status: 'active',
      permissions: buildFullSuperAdminPermissions(),
      invitedBy: 'system_bootstrap',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await runTransaction(db, async (tx) => {
        const govRef = doc(db, 'system_governance', 'super_admin_registry');
        const govSnap = await tx.get(govRef);
        const existingUids: Record<string, boolean> = govSnap.exists()
          ? { ...(govSnap.data().activeUids || {}) }
          : {};
        existingUids[user.uid] = true;

        tx.set(userDocRef, profile);
        tx.set(govRef, {
          activeUids: existingUids,
          activeCount: Object.keys(existingUids).length,
          updatedAt: serverTimestamp(),
        });
      });

      const createdSnap = await getDoc(userDocRef);
      return createdSnap.exists() ? (createdSnap.data() as AdminUserProfile) : profile;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admin_users/${user.uid}`);
    }
  }

  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [serverVerified, setServerVerified] = useState(false);

  const verifyWithServer = useCallback(async (user: User): Promise<boolean> => {
    try {
      const token = await user.getIdToken();
      const resp = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!resp.ok) return false;
      const body = (await resp.json()) as { verified?: boolean };
      return Boolean(body.verified);
    } catch {
      return false;
    }
  }, []);

  const syncUserState = useCallback(
    async (user: User | null) => {
      if (!user) {
        setFirebaseUser(null);
        setAdminProfile(null);
        setServerVerified(false);
        setAuthLoading(false);
        return null;
      }

      setFirebaseUser(user);
      setAuthError(null);
      try {
        const [verified, profile] = await Promise.all([
          verifyWithServer(user),
          bootstrapOrFetchAdminProfile(user),
        ]);
        setServerVerified(verified);
        setAdminProfile(profile);
        setAuthLoading(false);
        return profile;
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to verify administrator account.');
        setAdminProfile(null);
        setServerVerified(false);
        setAuthLoading(false);
        return null;
      }
    },
    [verifyWithServer]
  );

  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      void syncUserState(user);
    });
    return () => unsub();
  }, [syncUserState]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      return await syncUserState(cred.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setAuthError(msg);
      setAuthLoading(false);
      return null;
    }
  }, [syncUserState]);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
    setAdminProfile(null);
    setFirebaseUser(null);
    setServerVerified(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return null;
    return await syncUserState(auth.currentUser);
  }, [syncUserState]);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken();
  }, []);

  const hasPerm = useCallback(
    (moduleKey: ModuleKey, action: PermissionAction = 'view') =>
      canAccessModule(adminProfile, moduleKey, action),
    [adminProfile]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      adminProfile,
      authLoading,
      authError,
      serverVerified,
      isAuthorizedStaff: Boolean(adminProfile && adminProfile.status === 'active'),
      isSuperAdmin: Boolean(
        adminProfile && adminProfile.role === 'super_admin' && adminProfile.status === 'active'
      ),
      signInWithGoogle,
      signOutAdmin,
      refreshProfile,
      getIdToken,
      hasPerm,
    }),
    [
      firebaseUser,
      adminProfile,
      authLoading,
      authError,
      serverVerified,
      signInWithGoogle,
      signOutAdmin,
      refreshProfile,
      getIdToken,
      hasPerm,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AuthProvider');
  }
  return ctx;
}
