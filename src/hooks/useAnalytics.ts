import { useCallback, useEffect } from 'react';
import { trackVisitorEvent } from '../services/analyticsService';
import type { AnalyticsEventType } from '../types/portfolio';

export function useAnalytics() {
  useEffect(() => {
    void trackVisitorEvent('page_view', window.location.pathname || '/');
  }, []);

  const trackEvent = useCallback((eventType: AnalyticsEventType, pagePath = '/') => {
    void trackVisitorEvent(eventType, pagePath);
  }, []);

  return { trackEvent };
}
