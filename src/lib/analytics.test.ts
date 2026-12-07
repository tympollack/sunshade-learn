import { describe, it, expect } from 'vitest';
import { createAnalyticsClient } from '@digitalcanopy/analytics';
import {
  ANALYTICS_APP_ID,
  classifyPublicLandingClick,
  resolvePublicAnalyticsEndpoint,
} from './analytics';

describe('Public Landing Cookieless Analytics (@digitalcanopy/analytics)', () => {
  it('resolves public analytics endpoint without trailing slash duplication', () => {
    expect(resolvePublicAnalyticsEndpoint('https://hub.sunshade.icu/')).toBe(
      'https://hub.sunshade.icu/api/analytics/public'
    );
    expect(resolvePublicAnalyticsEndpoint('https://hub-stag.sunshade.icu')).toBe(
      'https://hub-stag.sunshade.icu/api/analytics/public'
    );
  });

  it('classifies Hub SSO and Digital Canopy CTA links accurately', () => {
    expect(
      classifyPublicLandingClick('https://hub.sunshade.icu/login?redirectTo=https%3A%2F%2Flearn.sunshade.icu', true)
    ).toEqual({ name: 'enter_hub_cta_click', section: 'navbar' });

    expect(
      classifyPublicLandingClick('https://hub.sunshade.icu/login?redirectTo=https%3A%2F%2Flearn.sunshade.icu', false)
    ).toEqual({ name: 'enter_hub_cta_click', section: 'hero' });

    expect(classifyPublicLandingClick('https://www.sunshade.icu', false)).toEqual({
      name: 'explore_canopy_cta_click',
      section: 'hero',
    });

    expect(classifyPublicLandingClick('https://sunshade.icu/privacy', false)).toBeNull();
  });

  it('batches anonymous events and rejects PII payload keys via @digitalcanopy/analytics', async () => {
    const flushed: Array<{ name: string; appId: string; path: string }> = [];
    const client = createAnalyticsClient({
      appId: ANALYTICS_APP_ID,
      batchSize: 10,
      transport: async (events) => {
        flushed.push(...events);
      },
    });

    expect(client.pageview('/')).toBe(true);
    expect(client.track('enter_hub_cta_click', { section: 'hero' })).toBe(true);
    expect(client.track('enter_hub_cta_click', { user_id: 'secret-uuid' })).toBe(false);
    expect(client.track('enter_hub_cta_click', { email: 'learner@example.com' })).toBe(false);

    await client.teardown();

    expect(flushed).toHaveLength(2);
    expect(flushed[0].appId).toBe('sunshade-learn');
    expect(flushed[0].name).toBe('pageview');
    expect(flushed[1].name).toBe('enter_hub_cta_click');
  });
});
