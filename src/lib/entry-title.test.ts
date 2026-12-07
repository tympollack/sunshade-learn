import { describe, it, expect } from 'vitest';
import { deriveTitleFromUrl, resolveSourceUriTitleState } from './entry-title';

describe('Entry Title Auto-Derivation (LogLearningDrawer)', () => {
  it('derives human-readable titles from valid HTTP(S) URLs regardless of scheme casing', () => {
    expect(deriveTitleFromUrl('https://example.org/raft-guide')).toBe('Raft guide (example.org)');
    expect(deriveTitleFromUrl('HTTPS://example.org/raft-guide')).toBe('Raft guide (example.org)');
    expect(deriveTitleFromUrl('ISBN 978-0-13-468599-1')).toBeNull();
  });

  it('retains auto-derived title when only URL scheme casing changes', () => {
    const initial = resolveSourceUriTitleState('https://example.org/raft-guide', {
      title: '',
      isTitleManuallyEdited: false,
      isTitleAutoDerived: false,
    });
    const uppercased = resolveSourceUriTitleState('HTTPS://example.org/raft-guide', initial);
    expect(uppercased).toEqual({
      title: 'Raft guide (example.org)',
      isTitleManuallyEdited: false,
      isTitleAutoDerived: true,
    });
  });

  it('clears an auto-derived title when the learner replaces the URL with an ISBN', () => {
    const afterUrl = resolveSourceUriTitleState('https://example.org/raft-guide', {
      title: '',
      isTitleManuallyEdited: false,
      isTitleAutoDerived: false,
    });
    expect(afterUrl).toEqual({
      title: 'Raft guide (example.org)',
      isTitleManuallyEdited: false,
      isTitleAutoDerived: true,
    });

    const afterIsbn = resolveSourceUriTitleState('ISBN 978-0-13-468599-1', afterUrl);
    expect(afterIsbn).toEqual({
      title: '',
      isTitleManuallyEdited: false,
      isTitleAutoDerived: false,
    });
  });

  it('preserves manually entered titles and deep-link titles when changing source URI', () => {
    const manual = resolveSourceUriTitleState('ISBN 978-0-13-468599-1', {
      title: 'Designing Data-Intensive Applications',
      isTitleManuallyEdited: true,
      isTitleAutoDerived: false,
    });
    expect(manual.title).toBe('Designing Data-Intensive Applications');

    const deepLinked = resolveSourceUriTitleState('ISBN 978-0-13-468599-1', {
      title: 'Documentation: consensus',
      isTitleManuallyEdited: false,
      isTitleAutoDerived: false,
    });
    expect(deepLinked.title).toBe('Documentation: consensus');
  });
});
