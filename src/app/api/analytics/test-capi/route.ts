import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  dispatchMetaCapiEvent,
  extractClientIp,
  persistStore,
  resolveRequestOrigin,
} from '@/src/lib/analytics-store';

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const userAgent = req.headers.get('user-agent') || 'Unknown';
  const origin = resolveRequestOrigin(req.headers);
  let body: {
    eventName?: string;
    eventId?: string;
    visitorId?: string;
    route?: string;
    fbp?: string;
    fbc?: string;
  } = {};

  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const eventId = body.eventId || `xmax_capi_${crypto.randomUUID()}`;
  const log = await dispatchMetaCapiEvent({
    eventName: body.eventName || 'ViewContent',
    eventId,
    sourceUrl: `${origin}${body.route || '/analytics'}`,
    ip,
    userAgent,
    visitorId: body.visitorId || 'diagnostic_session',
    fbp: body.fbp,
    fbc: body.fbc,
    customData: { content_name: 'X.MAX Service Catalogue', currency: 'INR' },
  });

  persistStore();
  return NextResponse.json({ ok: true, log });
}
