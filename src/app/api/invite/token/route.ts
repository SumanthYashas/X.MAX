import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken } from '@/src/lib/firebase-admin';

export async function POST(req: NextRequest) {
  const decoded = await verifyBearerToken(req.headers.get('authorization'));
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rawToken = crypto.randomBytes(24).toString('base64url');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  return NextResponse.json({
    ok: true,
    rawToken,
    tokenHash,
  });
}
