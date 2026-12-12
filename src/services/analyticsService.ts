import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AnalyticsEventType } from '../types/portfolio';

const SESSION_STORAGE_KEY = 'portfolio_anon_session_id';
const sentEventsCache = new Set<string>();

function generateRandomSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  const randomPart = Math.random().toString(36).slice(2, 12);
  const timePart = Date.now().toString(36);
  return `s_${timePart}_${randomPart}`;
}

export function getAnonymousSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[A-Za-z0-9_-]{8,128}$/.test(existing)) {
      return existing;
    }
    const nextId = generateRandomSessionId();
    sessionStorage.setItem(SESSION_STORAGE_KEY, nextId);
    return nextId;
  } catch {
    return generateRandomSessionId();
  }
}

function isDoNotTrackEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  return navigator.doNotTrack === '1' || (window as Window & { doNotTrack?: string }).doNotTrack === '1';
}

function getSafeReferrer(): string | null {
  if (typeof document === 'undefined' || !document.referrer) return null;
  try {
    const url = new URL(document.referrer);
    if (url.origin === window.location.origin) return null;
    return `${url.origin}${url.pathname}`.slice(0, 512);
  } catch {
    return null;
  }
}

export async function trackVisitorEvent(
  eventType: AnalyticsEventType,
  pagePath = '/'
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  if (isDoNotTrackEnabled()) return;

  const cleanPath = pagePath.slice(0, 255) || '/';
  const dedupKey = `${eventType}::${cleanPath}`;

  if (sentEventsCache.has(dedupKey)) return;
  sentEventsCache.add(dedupKey);

  const sessionId = getAnonymousSessionId();
  const referrer = eventType === 'page_view' ? getSafeReferrer() : null;

  try {
    const { error } = await supabase.functions.invoke('track-visitor', {
      body: {
        eventType,
        pagePath: cleanPath,
        sessionId,
        referrer,
      },
    });

    if (!error) return;
  } catch {
    // Fall back to direct SQL RPC if Edge Function isn't deployed yet
  }

  try {
    await supabase.rpc('record_visitor_event', {
      p_event_type: eventType,
      p_page_path: cleanPath,
      p_session_id: sessionId,
      p_referrer: referrer,
    });
  } catch {
    // Analytics must never interrupt user experience
  }
}
