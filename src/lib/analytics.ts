/**
 * Cookieless public-landing analytics configuration and CTA classifier
 * powered by @digitalcanopy/analytics.
 *
 * Strictly scoped to the unauthenticated landing page — never mounted for
 * authenticated learner sessions, /share/*, /signoff/*, or Socratic checks.
 */

export const ANALYTICS_APP_ID = 'sunshade-learn';

export function resolvePublicAnalyticsEndpoint(
  hubOrigin = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
    ?.VITE_HUB_ORIGIN || 'https://hub.sunshade.icu'
): string {
  const normalized = hubOrigin.trim().replace(/\/+$/, '') || 'https://hub.sunshade.icu';
  return `${normalized}/api/analytics/public`;
}

export interface LandingClickTelemetry {
  name: 'enter_hub_cta_click' | 'explore_canopy_cta_click';
  section: 'navbar' | 'hero';
}

export function classifyPublicLandingClick(
  href: string,
  inHeader: boolean
): LandingClickTelemetry | null {
  const trimmed = href.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed, 'https://learn.sunshade.icu');
    const host = parsed.hostname.toLowerCase();

    if (host === 'hub.sunshade.icu') {
      return {
        name: 'enter_hub_cta_click',
        section: inHeader ? 'navbar' : 'hero',
      };
    }

    if (host === 'sunshade.icu' || host === 'www.sunshade.icu') {
      if (parsed.pathname === '/' || parsed.pathname === '') {
        return {
          name: 'explore_canopy_cta_click',
          section: 'hero',
        };
      }
    }
  } catch {
    return null;
  }

  return null;
}
