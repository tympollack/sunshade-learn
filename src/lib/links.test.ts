import { describe, it, expect } from 'vitest';
import { getSafeExternalHref, hasSurveillanceTokens, sanitizeLearningUri } from './links';

describe('Learning URI Sanitization (@digitalcanopy/links)', () => {
  it('strips surveillance query parameters while preserving clean query params', () => {
    const dirty = 'https://docs.sunshade.icu/guide?slug=raft&fbclid=123&gclid=abc&utm_source=docs';
    expect(hasSurveillanceTokens(dirty)).toBe(true);

    const clean = sanitizeLearningUri(dirty);
    expect(clean).toBe('https://docs.sunshade.icu/guide?slug=raft&utm_source=docs');
    expect(hasSurveillanceTokens(clean!)).toBe(false);
  });

  it('rejects dangerous executable schemes with null', () => {
    expect(sanitizeLearningUri('javascript:alert(1)')).toBeNull();
    expect(sanitizeLearningUri('  DATA:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeLearningUri('vbscript:msgbox(1)')).toBeNull();
  });

  it('preserves plain non-URL references such as ISBNs', () => {
    expect(sanitizeLearningUri('ISBN 978-0-13-468599-1')).toBe('ISBN 978-0-13-468599-1');
    expect(sanitizeLearningUri('   ')).toBe('');
  });

  it('only permits sanitized http(s) URLs for external anchor rendering', () => {
    expect(getSafeExternalHref('https://example.com/course?fbclid=xyz')).toBe(
      'https://example.com/course'
    );
    expect(getSafeExternalHref('http://localhost:3000/lab')).toBe('http://localhost:3000/lab');
    expect(getSafeExternalHref('javascript:alert(1)')).toBeNull();
    expect(getSafeExternalHref('ISBN 978-0-13-468599-1')).toBeNull();
    expect(getSafeExternalHref(null)).toBeNull();
  });
});
