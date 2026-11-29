import { NextRequest, NextResponse } from 'next/server';
import {
  extractClientIp,
  getStore,
  resolveGeoForIp,
} from '@/src/lib/analytics-store';

export async function GET(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const currentLocation = await resolveGeoForIp(ip);
  const store = getStore();

  const sessions = Object.values(store.sessions);
  const visitors = Object.values(store.visitors);

  const uniqueVisitors = visitors.length;
  const sameVisitors = visitors.filter((v) => v.visitCount >= 2).length;
  const firstTimeVisitors = Math.max(0, uniqueVisitors - sameVisitors);
  const totalVisits = sessions.length;
  const returningSessions = sessions.filter((s) => s.isReturning).length;

  const totalClicks = sessions.reduce((sum, s) => sum + s.clicks, 0);
  const bouncedSessions = sessions.filter((s) => s.bounced).length;
  const engagedSessions = totalVisits - bouncedSessions;
  const bounceRate =
    totalVisits === 0 ? 0 : Number(((bouncedSessions / totalVisits) * 100).toFixed(1));

  const totalWatchSeconds = sessions.reduce((sum, s) => sum + s.watchSeconds, 0);
  const avgWatchSeconds =
    totalVisits === 0 ? 0 : Math.round(totalWatchSeconds / totalVisits);

  const topClicks = Object.values(store.clickCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const locMap = new Map<
    string,
    {
      key: string;
      city: string;
      country: string;
      countryCode: string;
      sessions: number;
      visitors: Set<string>;
      watchSeconds: number;
      clicks: number;
    }
  >();

  for (const s of sessions) {
    const key = `${s.location.city}, ${s.location.country}`;
    let entry = locMap.get(key);
    if (!entry) {
      entry = {
        key,
        city: s.location.city,
        country: s.location.country,
        countryCode: s.location.countryCode,
        sessions: 0,
        visitors: new Set(),
        watchSeconds: 0,
        clicks: 0,
      };
      locMap.set(key, entry);
    }
    entry.sessions += 1;
    entry.visitors.add(s.visitorId);
    entry.watchSeconds += s.watchSeconds;
    entry.clicks += s.clicks;
  }

  const locationBreakdown = Array.from(locMap.values())
    .map((l) => ({
      location: l.key,
      city: l.city,
      country: l.country,
      countryCode: l.countryCode,
      sessions: l.sessions,
      uniqueVisitors: l.visitors.size,
      watchSeconds: l.watchSeconds,
      clicks: l.clicks,
    }))
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 12);

  const routeWatchMap: Record<string, number> = {};
  for (const s of sessions) {
    for (const [r, secs] of Object.entries(s.routeWatchSeconds)) {
      routeWatchMap[r] = (routeWatchMap[r] || 0) + secs;
    }
  }
  const allRoutes = Array.from(
    new Set([...Object.keys(store.routeViews), ...Object.keys(routeWatchMap)])
  );
  const routeBreakdown = allRoutes
    .map((route) => ({
      route,
      views: store.routeViews[route] || 0,
      watchSeconds: routeWatchMap[route] || 0,
    }))
    .sort((a, b) => b.views - a.views);

  const visitorFeed = sessions
    .slice()
    .sort((a, b) => b.lastActiveAt - a.lastActiveAt)
    .slice(0, 25)
    .map((s) => ({
      sessionId: s.sessionId,
      visitorId: s.visitorId,
      visitorType: s.isReturning ? 'same' : 'unique',
      visitNumber: s.visitNumber,
      ip: s.ip,
      location: `${s.location.city}, ${s.location.country}`,
      countryCode: s.location.countryCode,
      isp: s.location.isp,
      landingRoute: s.landingRoute,
      pageviews: s.pageviews,
      clicks: s.clicks,
      watchSeconds: s.watchSeconds,
      bounced: s.bounced,
      startedAt: s.startedAt,
      lastActiveAt: s.lastActiveAt,
    }));

  return NextResponse.json({
    currentSession: {
      ip,
      location: currentLocation,
    },
    kpis: {
      totalVisits,
      uniqueVisitors,
      sameVisitors,
      firstTimeVisitors,
      returningSessions,
      totalClicks,
      bounceRate,
      bouncedSessions,
      engagedSessions,
      totalWatchSeconds,
      avgWatchSeconds,
    },
    topClicks,
    locationBreakdown,
    routeBreakdown,
    visitorFeed,
    recentEvents: store.recentEvents.slice(0, 25),
    capiLogs: store.capiLogs.slice(0, 20),
    sitemapSubmissions: store.sitemapSubmissions.slice(0, 12),
  });
}
