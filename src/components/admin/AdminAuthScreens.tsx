'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '@/src/lib/auth-context';
import { claimAdminInvite } from '@/src/lib/xmax-db';

async function sha256HexBrowser(raw: string): Promise<string> {
  const bytes = new TextEncoder().encode(raw);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function AdminLoginScreen() {
  const router = useRouter();
  const {
    firebaseUser,
    adminProfile,
    authLoading,
    authError,
    isAuthorizedStaff,
    isSuperAdmin,
    signInWithGoogle,
    signOutAdmin,
  } = useAdminAuth();

  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthorizedStaff && adminProfile) {
      router.replace(isSuperAdmin ? '/super-admin' : '/admin');
    }
  }, [authLoading, isAuthorizedStaff, isSuperAdmin, adminProfile, router]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      const profile = await signInWithGoogle();
      if (profile && profile.status === 'active') {
        router.replace(profile.role === 'super_admin' ? '/super-admin' : '/admin');
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col justify-center items-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <Link href="/" aria-label="Return to X.MAX Storefront">
            <img
              src="/assets/aistudio/Asset_1_964a5860.png"
              alt="X.MAX"
              className="h-5 w-auto object-contain"
            />
          </Link>
          <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-slate-100 text-slate-700">
            STAFF PORTAL
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-[#111418]">
            X.MAX Operations &amp; Governance
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Private backend for authorized Super Admins and module-scoped Administrators. Public
            account registration is disabled.
          </p>
        </div>

        {authError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {firebaseUser && !authLoading && (!adminProfile || adminProfile.status !== 'active') && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-2">
            <p className="font-semibold">
              {adminProfile
                ? `Account status: ${adminProfile.status.toUpperCase()}`
                : 'Uninvited Account'}
            </p>
            <p>
              Signed in as <strong>{firebaseUser.email}</strong>, which is not currently authorized
              to access X.MAX admin modules. Ask an active Super Admin to issue a secure single-use
              invitation link.
            </p>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="mt-1 underline font-medium cursor-pointer"
            >
              Sign out &amp; switch Google account
            </button>
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            disabled={authLoading || signingIn}
            onClick={() => void handleGoogleSignIn()}
            className="w-full h-11 rounded-xl bg-[#111418] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Lock className="w-4 h-4 text-[#ff5512]" />
            <span>{signingIn ? 'Verifying Credentials...' : 'Sign In with Authorized Google Account'}</span>
          </button>

          <Link
            href="/"
            className="w-full h-10 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center"
          >
            Back to Public Storefront
          </Link>
        </div>

        <p className="text-[11px] text-slate-400 text-center">
          Protected by Firebase Authentication, verified token verification, and Firestore RBAC rules.
        </p>
      </div>
    </div>
  );
}

function AcceptInviteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawToken = searchParams.get('token') || '';
  const { firebaseUser, adminProfile, authLoading, signInWithGoogle, signOutAdmin, refreshProfile } =
    useAdminAuth();

  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [claimedRole, setClaimedRole] = useState<string | null>(null);

  const handleClaim = async () => {
    setError(null);
    if (!rawToken || rawToken.length < 16) {
      setError('Invalid or missing invitation token in URL.');
      return;
    }

    setClaiming(true);
    try {
      let activeUser = firebaseUser;
      if (!activeUser) {
        await signInWithGoogle();
        const { auth } = await import('@/src/lib/firebase');
        activeUser = auth.currentUser;
      }
      if (!activeUser || !activeUser.email) {
        throw new Error('Google sign-in is required to verify your invited email.');
      }

      const tokenHash = await sha256HexBrowser(rawToken);
      const profile = await claimAdminInvite({
        tokenHash,
        uid: activeUser.uid,
        email: activeUser.email,
        fullName: activeUser.displayName || activeUser.email.split('@')[0],
      });

      await refreshProfile();
      setClaimedRole(profile.role);
      window.setTimeout(() => {
        router.replace(profile.role === 'super_admin' ? '/super-admin' : '/admin');
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to claim administrator invitation.');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col justify-center items-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <img
            src="/assets/aistudio/Asset_1_964a5860.png"
            alt="X.MAX"
            className="h-5 w-auto object-contain"
          />
          <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-orange-50 text-[#ff5512]">
            INVITATION
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-semibold text-[#111418]">Accept Staff Invitation</h1>
          <p className="text-sm text-slate-600">
            Verify with the exact Google account invited by your X.MAX Super Admin to activate your
            role and module permissions.
          </p>
        </div>

        {!rawToken && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
            No invitation token found in URL. Please use the full invite URL provided by your Super
            Admin.
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {claimedRole ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900 flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>
              Invitation accepted as <strong>{claimedRole.replace('_', ' ')}</strong>. Redirecting
              to your workspace...
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            {firebaseUser && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 flex items-center justify-between">
                <span className="truncate">Signed in: {firebaseUser.email}</span>
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="text-[#ff5512] font-medium hover:underline shrink-0 ml-2 cursor-pointer"
                >
                  Switch
                </button>
              </div>
            )}

            {adminProfile && adminProfile.status === 'active' ? (
              <Link
                href={adminProfile.role === 'super_admin' ? '/super-admin' : '/admin'}
                className="w-full h-11 rounded-xl bg-[#111418] text-white text-sm font-medium hover:bg-slate-800 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#ff5512]" />
                <span>Already Active — Open Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <button
                type="button"
                disabled={!rawToken || claiming || authLoading}
                onClick={() => void handleClaim()}
                className="w-full h-11 rounded-xl bg-[#ff5512] text-white text-sm font-semibold hover:bg-[#e5480c] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {claiming
                    ? 'Activating Account...'
                    : firebaseUser
                    ? 'Claim Invitation with Current Account'
                    : 'Verify Google Email & Claim Invite'}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function AcceptInviteScreen() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center text-sm font-mono text-slate-500">
          Loading invitation...
        </div>
      }
    >
      <AcceptInviteInner />
    </Suspense>
  );
}
