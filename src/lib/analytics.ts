declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

function pushDataLayer(payload: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

function fireGtagEvent(eventName: string, params: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

function firePixelEvent(
  eventName: string,
  eventId: string,
  params?: Record<string, unknown>
) {
  if (typeof window === 'undefined') return;
  if (typeof window.fbq === 'function') {
    if (params) {
      window.fbq('track', eventName, params, { eventID: eventId });
    } else {
      window.fbq('track', eventName, {}, { eventID: eventId });
    }
  }
}

export function trackPageView(routePath: string, title: string) {
  if (typeof window === 'undefined') return;
  const eventId = generateId('pv');

  fireGtagEvent('page_view', {
    page_path: routePath,
    page_title: title,
    page_location: window.location.href,
  });
  pushDataLayer({
    event: 'xmax_page_view',
    page_path: routePath,
    page_title: title,
    event_id: eventId,
  });
  firePixelEvent('PageView', eventId, { content_name: title, page_path: routePath });
}

export function trackClick(label: string, elementType: string, routePath: string) {
  const eventId = generateId('clk');
  const cleanLabel = label.trim().slice(0, 80) || elementType;

  fireGtagEvent('ui_click', {
    event_category: elementType,
    event_label: cleanLabel,
    page_path: routePath,
  });
  pushDataLayer({
    event: 'xmax_click',
    click_label: cleanLabel,
    element_type: elementType,
    page_path: routePath,
    event_id: eventId,
  });
}

export function sendWatchHeartbeat(routePath: string, deltaSeconds: number, _useBeacon = false) {
  if (deltaSeconds <= 0) return;
  fireGtagEvent('user_engagement', {
    engagement_time_msec: Math.round(deltaSeconds * 1000),
    page_path: routePath,
  });
  pushDataLayer({
    event: 'xmax_watch_time',
    watch_seconds: deltaSeconds,
    page_path: routePath,
  });
}

export function trackLeadConversion(
  label: string,
  routePath: string,
  estimatedValueInr?: number
) {
  const eventId = generateId('lead');
  const customData: Record<string, unknown> = {
    content_name: label,
    currency: 'INR',
    ...(estimatedValueInr ? { value: estimatedValueInr } : {}),
  };

  fireGtagEvent('generate_lead', {
    event_label: label,
    currency: 'INR',
    value: estimatedValueInr ?? 0,
  });
  pushDataLayer({
    event: 'xmax_lead',
    lead_label: label,
    value_inr: estimatedValueInr ?? 0,
    event_id: eventId,
  });
  firePixelEvent('Lead', eventId, customData);
}
