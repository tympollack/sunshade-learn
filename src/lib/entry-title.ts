/**
 * Helpers for deriving and managing human-readable titles from pasted URLs
 * in LogLearningDrawer without leaving stale URL-generated titles behind when
 * a learner switches to a plain reference such as an ISBN.
 */

export function deriveTitleFromUrl(rawUri: string): string | null {
  const trimmed = rawUri.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');
    if (!host.includes('.')) return null;
    const lastSegment = parsed.pathname
      .split('/')
      .filter(Boolean)
      .pop()
      ?.replace(/[-_]/g, ' ')
      ?.replace(/\.[a-z0-9]+$/i, '');
    if (lastSegment && lastSegment.length > 2) {
      const pretty = lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1);
      return `${pretty} (${host})`;
    }
    return `Resource from ${host}`;
  } catch {
    return null;
  }
}

export interface SourceTitleState {
  title: string;
  isTitleManuallyEdited: boolean;
  isTitleAutoDerived: boolean;
}

export function resolveSourceUriTitleState(
  nextUri: string,
  current: SourceTitleState
): SourceTitleState {
  const derived = deriveTitleFromUrl(nextUri);

  if (derived) {
    if (!current.isTitleManuallyEdited || !current.title.trim()) {
      return {
        title: derived,
        isTitleManuallyEdited: false,
        isTitleAutoDerived: true,
      };
    }
    return current;
  }

  if (current.isTitleAutoDerived && !current.isTitleManuallyEdited) {
    return {
      title: '',
      isTitleManuallyEdited: false,
      isTitleAutoDerived: false,
    };
  }

  return current;
}
