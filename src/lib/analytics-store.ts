import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface GeoLocation {
  city: string;
  region: string;
  country: string;
  countryCode: string;
  timezone: string;
  isp: string;
  isPrivateNetwork: boolean;
}

export interface VisitorRecord {
  visitorId: string;
  firstSeen: number;
  lastSeen: number;
  visitCount: number;
  lastIp: string;
  location: GeoLocation;
}

export interface SessionRecord {
  sessionId: string;
  visitorId: string;
  isReturning: boolean;
  visitNumber: number;
  startedAt: number;
  lastActiveAt: number;
  ip: string;
  location: GeoLocation;
  userAgent: string;
  referrer: string;
  landingRoute: string;
  pageviews: number;
  routesVisited: string[];
  clicks: number;
  watchSeconds: number;
  routeWatchSeconds: Record<string, number>;
  bounced: boolean;
}

export interface ClickStat {
  label: string;
  elementType: string;
  route: string;
  count: number;
  lastClickedAt: number;
}

export interface RecentEvent {
  id: string;
  timestamp: number;
  type:
    | 'session_start'
    | 'page_view'
    | 'click'
    | 'watch_ping'
    | 'quote_lead'
    | 'studio_export'
    | 'capi'
    | 'seo';
  label: string;
  route: string;
  visitorId: string;
  ip: string;
  location: string;
  eventId?: string;
}

export interface CapiLog {
  id: string;
  timestamp: number;
  eventName: string;
  eventId: string;
  sourceUrl: string;
  status: 'sent' | 'awaiting_credentials' | 'error';
  httpStatus?: number;
  eventsReceived?: number;
  fbtraceId?: string;
  message: string;
}

export interface SitemapSubmissionLog {
  id: string;
  timestamp: number;
  engine: string;
  sitemapUrl: string;
  status: 'submitted' | 'verified_live' | 'action_needed' | 'error';
  httpStatus?: number;
  detail: string;
}

export interface AnalyticsStore {
  visitors: Record<string, VisitorRecord>;
  sessions: Record<string, SessionRecord>;
  clickCounts: Record<string, ClickStat>;
  routeViews: Record<string, number>;
  recentEvents: RecentEvent[];
  capiLogs: CapiLog[];
  sitemapSubmissions: SitemapSubmissionLog[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'analytics-store.json');

declare global {
  var _xmaxAnalyticsStore: AnalyticsStore | undefined;
  var _xmaxGeoCache: Map<string, GeoLocation> | undefined;
}

export function createEmptyStore(): AnalyticsStore {
  return {
    visitors: {},
    sessions: {},
    clickCounts: {},
    routeViews: {},
    recentEvents: [],
    capiLogs: [],
    sitemapSubmissions: [],
  };
}

function loadStore(): AnalyticsStore {
  if (global._xmaxAnalyticsStore) {
    return global._xmaxAnalyticsStore;
  }
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createEmptyStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
      global._xmaxAnalyticsStore = initial;
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AnalyticsStore>;
    const hydrated: AnalyticsStore = {
      visitors: parsed.visitors ?? {},
      sessions: parsed.sessions ?? {},
      clickCounts: parsed.clickCounts ?? {},
      routeViews: parsed.routeViews ?? {},
      recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents : [],
      capiLogs: Array.isArray(parsed.capiLogs) ? parsed.capiLogs : [],
      sitemapSubmissions: Array.isArray(parsed.sitemapSubmissions)
        ? parsed.sitemapSubmissions
        : [],
    };
    global._xmaxAnalyticsStore = hydrated;
    return hydrated;
  } catch {
    const empty = createEmptyStore();
    global._xmaxAnalyticsStore = empty;
    return empty;
  }
}

export function getStore(): AnalyticsStore {
  return loadStore();
}

export function resetStore(): AnalyticsStore {
  const empty = createEmptyStore();
  global._xmaxAnalyticsStore = empty;
  persistStore();
  return empty;
}

export function persistStore() {
  const store = getStore();
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(store), 'utf8');
    fs.renameSync(tmp, STORE_PATH);
  } catch {
    // Ignore read-only disk constraints
  }
}

export function getIntegrationEnv() {
  return {
    ga4MeasurementId: (process.env.GA4_MEASUREMENT_ID || process.env.VITE_GA4_MEASUREMENT_ID || '').trim(),
    gtmContainerId: (process.env.GTM_CONTAINER_ID || process.env.VITE_GTM_ID || '').trim(),
    googleSiteVerification: (
      process.env.GOOGLE_SITE_VERIFICATION ||
      process.env.VITE_GSC_VERIFICATION ||
      ''
    ).trim(),
    gscAccessToken: (process.env.GSC_ACCESS_TOKEN || '').trim(),
    metaPixelId: (process.env.META_PIXEL_ID || process.env.VITE_META_PIXEL_ID || '').trim(),
    metaCapiAccessToken: (process.env.META_CAPI_ACCESS_TOKEN || '').trim(),
    metaCapiTestEventCode: (process.env.META_CAPI_TEST_EVENT_CODE || '').trim(),
  };
}

export function resolveRequestOrigin(headers: Headers): string {
  const envUrl = process.env.APP_URL;
  if (envUrl && envUrl.startsWith('http') && !envUrl.includes('MY_APP_URL')) {
    return envUrl.replace(/\/+$/, '');
  }
  const protoHeader = headers.get('x-forwarded-proto') || 'https';
  const proto = protoHeader.split(',')[0].trim();
  const host = headers.get('x-forwarded-host') || headers.get('host') || 'localhost:3000';
  return `${proto}://${host}`.replace(/\/+$/, '');
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  let ip = '';
  if (forwarded) {
    ip = forwarded.split(',')[0].trim();
  } else if (headers.get('x-real-ip')) {
    ip = (headers.get('x-real-ip') || '').trim();
  } else {
    ip = '127.0.0.1';
  }
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }
  if (ip === '::1') {
    ip = '127.0.0.1';
  }
  return ip || '127.0.0.1';
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

function isPrivateIp(ip: string): boolean {
  if (!ip) return true;
  if (ip === '127.0.0.1' || ip === '::1' || ip === '0.0.0.0') return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.')) return true;
  if (ip.startsWith('172.')) {
    const second = Number(ip.split('.')[1]);
    if (second >= 16 && second <= 31) return true;
  }
  if (ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80')) return true;
  return false;
}

function timezoneFallbackGeo(tz?: string): GeoLocation {
  const cleanTz = tz || 'UTC';
  const parts = cleanTz.split('/');
  const cityHint = parts.length > 1 ? parts[parts.length - 1].replace(/_/g, ' ') : 'Local Network';
  let countryHint = 'Local / Proxy';
  let code = 'LOC';

  if (cleanTz.startsWith('Asia/Kolkata') || cleanTz.startsWith('Asia/Calcutta')) {
    countryHint = 'India (Local Network)';
    code = 'IN';
  } else if (cleanTz.startsWith('America/')) {
    countryHint = 'Americas (Local Network)';
    code = 'US';
  } else if (cleanTz.startsWith('Europe/')) {
    countryHint = 'Europe (Local Network)';
    code = 'EU';
  } else if (cleanTz.startsWith('Asia/')) {
    countryHint = 'Asia (Local Network)';
    code = 'AS';
  }

  return {
    city: cityHint,
    region: cleanTz,
    country: countryHint,
    countryCode: code,
    timezone: cleanTz,
    isp: 'Direct / Local Interface',
    isPrivateNetwork: true,
  };
}

export async function resolveGeoForIp(ip: string, clientTz?: string): Promise<GeoLocation> {
  if (isPrivateIp(ip)) {
    return timezoneFallbackGeo(clientTz);
  }
  if (!global._xmaxGeoCache) {
    global._xmaxGeoCache = new Map();
  }
  const cached = global._xmaxGeoCache.get(ip);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2400);
    const resp = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (resp.ok) {
      const data = (await resp.json()) as {
        success?: boolean;
        city?: string;
        region?: string;
        country?: string;
        country_code?: string;
        timezone?: { id?: string };
        connection?: { isp?: string };
      };
      if (data.success !== false && (data.city || data.country)) {
        const resolved: GeoLocation = {
          city: data.city || 'Unknown City',
          region: data.region || 'Unknown Region',
          country: data.country || 'Unknown Country',
          countryCode: data.country_code || 'XX',
          timezone: data.timezone?.id || clientTz || 'UTC',
          isp: data.connection?.isp || 'Unknown ISP',
          isPrivateNetwork: false,
        };
        global._xmaxGeoCache.set(ip, resolved);
        return resolved;
      }
    }
  } catch {
    // Graceful fallback
  }

  const fallback: GeoLocation = {
    city: 'Public Network',
    region: clientTz || 'Unknown',
    country: 'Unresolved Region',
    countryCode: 'XX',
    timezone: clientTz || 'UTC',
    isp: 'External IP',
    isPrivateNetwork: false,
  };
  global._xmaxGeoCache.set(ip, fallback);
  return fallback;
}

export async function dispatchMetaCapiEvent(params: {
  eventName: string;
  eventId: string;
  sourceUrl: string;
  ip: string;
  userAgent: string;
  visitorId: string;
  fbp?: string;
  fbc?: string;
  customData?: Record<string, unknown>;
}): Promise<CapiLog> {
  const store = getStore();
  const env = getIntegrationEnv();
  const baseLog: CapiLog = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    eventName: params.eventName,
    eventId: params.eventId,
    sourceUrl: params.sourceUrl,
    status: 'awaiting_credentials',
    message: '',
  };

  if (!env.metaPixelId || !env.metaCapiAccessToken) {
    const missing = [
      !env.metaPixelId ? 'META_PIXEL_ID' : null,
      !env.metaCapiAccessToken ? 'META_CAPI_ACCESS_TOKEN' : null,
    ]
      .filter(Boolean)
      .join(' & ');
    const logEntry: CapiLog = {
      ...baseLog,
      status: 'awaiting_credentials',
      message: `Prepared deduplicated CAPI payload (${params.eventId}). Configure ${missing} in environment secrets to stream live.`,
    };
    store.capiLogs.unshift(logEntry);
    store.capiLogs = store.capiLogs.slice(0, 35);
    return logEntry;
  }

  const userData: Record<string, unknown> = {
    client_ip_address: params.ip,
    client_user_agent: params.userAgent,
    external_id: [sha256Hex(params.visitorId)],
  };
  if (params.fbp) userData.fbp = params.fbp;
  if (params.fbc) userData.fbc = params.fbc;

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: params.eventName,
        event_time: Math.floor(Date.now() / 1000),
        action_source: 'website',
        event_id: params.eventId,
        event_source_url: params.sourceUrl,
        user_data: userData,
        custom_data: params.customData ?? {},
      },
    ],
  };

  if (env.metaCapiTestEventCode) {
    payload.test_event_code = env.metaCapiTestEventCode;
  }

  try {
    const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(
      env.metaPixelId
    )}/events?access_token=${encodeURIComponent(env.metaCapiAccessToken)}`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = (await resp.json()) as {
      events_received?: number;
      fbtrace_id?: string;
      error?: { message?: string };
    };

    const logEntry: CapiLog = {
      ...baseLog,
      httpStatus: resp.status,
      eventsReceived: body.events_received,
      fbtraceId: body.fbtrace_id,
      status: resp.ok ? 'sent' : 'error',
      message: resp.ok
        ? `Delivered to Meta Graph API (received: ${body.events_received ?? 1})`
        : body.error?.message || `Graph API HTTP ${resp.status}`,
    };
    store.capiLogs.unshift(logEntry);
    store.capiLogs = store.capiLogs.slice(0, 35);
    return logEntry;
  } catch (err) {
    const logEntry: CapiLog = {
      ...baseLog,
      status: 'error',
      message: err instanceof Error ? err.message : 'Network error dispatching CAPI event',
    };
    store.capiLogs.unshift(logEntry);
    store.capiLogs = store.capiLogs.slice(0, 35);
    return logEntry;
  }
}
