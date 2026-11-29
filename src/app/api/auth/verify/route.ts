import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken } from '@/src/lib/firebase-admin';

export async function POST(req: NextRequest) {
  const decoded = await verifyBearerToken(req.headers.get('authorization'));
  if (!decoded) {
    return NextResponse.json({ verified: false, error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({
    verified: true,
    uid: decoded.uid,
    email: decoded.email || null,
    emailVerified: Boolean(decoded.email_verified),
  });
}
