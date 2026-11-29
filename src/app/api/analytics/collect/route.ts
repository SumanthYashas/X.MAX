import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  type CapiLog,
  dispatchMetaCapiEvent,
  extractClientIp,
  getStore,
  persistStore,
  type RecentEvent,
  resolveGeoForIp,
  resolveRequestOrigin,
  sha256Hex,
} from '@/src/lib/analytics-store';

export async function POST(req: NextRequest) {
  let body: {
    type?: RecentEvent['type'];
    visitorId?: string;
    sessionId?: string;
    route?: string;
    title?: string;
    label?: string;
    elementType?: string;
    deltaSeconds?: number;
    referrer?: string;
    timezone?: string;
    sourceUrl?: string;
    eventId?: string;
    capiEventName?: string;
    fbp?: string;
    fbc?: string;
    customData?: Record<string, unknown>;
  } = {};

  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const store = getStore();
  const now = Date.now();
  const ip = extractClientIp(req.headers);
  const userAgent = req.headers.get('user-agent') || 'Unknown';
  const resolvedLocation = await resolveGeoForIp(ip, body.timezone);
  const visitorId = (body.visitorId || sha256Hex(`${ip}-${userAgent}`).slice(0, 16)).slice(0, 64);
  const sessionId = (body.sessionId || `${visitorId}-${Math.floor(now / 1800000)}`).slice(0, 64);
  const route = body.route || '/';
  const eventType = body.type || 'page_view';

  let visitor = store.visitors[visitorId];
  const isNewSessionRecord = !store.sessions[sessionId];

  if (!visitor) {
    visitor = {
      visitorId,
      firstSeen: now,
      lastSeen: now,
      visitCount: 1,
      lastIp: ip,
      location: resolvedLocation,
    };
    store.visitors[visitorId] = visitor;
  } else {
    visitor.lastSeen = now;
    visitor.lastIp = ip;
    if (!resolvedLocation.isPrivateNetwork || body.timezone) {
      visitor.location = resolvedLocation;
    }
    if (isNewSessionRecord) {
      visitor.visitCount += 1;
    }
  }

  let session = store.sessions[sessionId];
  if (!session) {
    session = {
      sessionId,
      visitorId,
      isReturning: visitor.visitCount > 1,
      visitNumber: visitor.visitCount,
      startedAt: now,
      lastActiveAt: now,
      ip,
      location:
        resolvedLocation.isPrivateNetwork && !body.timezone
          ? visitor.location
          : resolvedLocation,
      userAgent,
      referrer: body.referrer || 'Direct',
      landingRoute: route,
      pageviews: 0,
      routesVisited: [],
      clicks: 0,
      watchSeconds: 0,
      routeWatchSeconds: {},
      bounced: true,
    };
    store.sessions[sessionId] = session;
  } else {
    session.lastActiveAt = now;
    session.ip = ip;
    if (!resolvedLocation.isPrivateNetwork || body.timezone) {
      session.location = resolvedLocation;
    }
  }

  const location = session.location;
  const locationText = `${location.city}, ${location.country}`;

  if (eventType === 'page_view' || eventType === 'session_start') {
    session.pageviews += 1;
    if (!session.routesVisited.includes(route)) {
      session.routesVisited.push(route);
    }
    store.routeViews[route] = (store.routeViews[route] || 0) + 1;
    store.recentEvents.unshift({
      id: crypto.randomUUID(),
      timestamp: now,
      type: 'page_view',
      label: body.title ? `Viewed ${route}` : `Page View ${route}`,
      route,
      visitorId,
      ip,
      location: locationText,
      eventId: body.eventId,
    });
  } else if (eventType === 'click') {
    session.clicks += 1;
    const label = (body.label || 'UI Action').trim().slice(0, 80);
    const clickKey = `${route}::${label}`;
    const existing = store.clickCounts[clickKey];
    store.clickCounts[clickKey] = {
      label,
      elementType: body.elementType || 'button',
      route,
      count: (existing?.count || 0) + 1,
      lastClickedAt: now,
    };
    store.recentEvents.unshift({
      id: crypto.randomUUID(),
      timestamp: now,
      type: 'click',
      label,
      route,
      visitorId,
      ip,
      location: locationText,
      eventId: body.eventId,
    });
  } else if (eventType === 'watch_ping') {
    const delta = Math.max(0, Math.min(Number(body.deltaSeconds) || 0, 60));
    session.watchSeconds += delta;
    session.routeWatchSeconds[route] = (session.routeWatchSeconds[route] || 0) + delta;
  } else if (eventType === 'quote_lead' || eventType === 'studio_export') {
    session.clicks += 1;
    store.recentEvents.unshift({
      id: crypto.randomUUID(),
      timestamp: now,
      type: eventType,
      label: body.label || eventType,
      route,
      visitorId,
      ip,
      location: locationText,
      eventId: body.eventId,
    });
  }

  if (session.pageviews > 1 || session.clicks > 0 || session.watchSeconds >= 10) {
    session.bounced = false;
  }

  store.recentEvents = store.recentEvents.slice(0, 60);

  let capiResult: CapiLog | null = null;
  if (body.capiEventName && body.eventId) {
    const origin = resolveRequestOrigin(req.headers);
    capiResult = await dispatchMetaCapiEvent({
      eventName: body.capiEventName,
      eventId: body.eventId,
      sourceUrl: body.sourceUrl || `${origin}${route}`,
      ip,
      userAgent,
      visitorId,
      fbp: body.fbp,
      fbc: body.fbc,
      customData: body.customData,
    });
  }

  persistStore();

  return NextResponse.json({
    ok: true,
    visitorType: session.isReturning ? 'same_visitor' : 'unique_visitor',
    visitCount: visitor.visitCount,
    sessionBounced: session.bounced,
    sessionWatchSeconds: session.watchSeconds,
    ip,
    location,
    capi: capiResult,
  });
}
