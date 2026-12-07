import { hasSurveillanceTokens, sanitizeUrl } from '@digitalcanopy/links';

export { hasSurveillanceTokens };

/**
 * Sanitizes a learner-supplied URI or reference string:
 * - Strips surveillance/ad-tech query parameters (fbclid, gclid, igshid, etc.)
 *   via @digitalcanopy/links.
 * - Rejects dangerous executable schemes (javascript:, vbscript:, data:) by
 *   returning null so they are never persisted or linked.
 * - Preserves non-URL text references such as ISBNs or chapter citations.
 */
export function sanitizeLearningUri(rawUri: string): string | null {
  const trimmed = rawUri.trim();
  if (!trimmed) return '';

  const sanitized = sanitizeUrl(trimmed);
  if (sanitized === 'about:blank') {
    return null;
  }

  return sanitized;
}

/**
 * Returns a safe http(s) URL for external anchor rendering, or null when the
 * stored reference is non-HTTP (e.g. an ISBN) or blocked as unsafe.
 */
export function getSafeExternalHref(rawUri: string | null | undefined): string | null {
  if (!rawUri) return null;
  const sanitized = sanitizeLearningUri(rawUri);
  if (!sanitized) return null;

  try {
    const parsed = new URL(sanitized);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return sanitized;
    }
    return null;
  } catch {
    return null;
  }
}
