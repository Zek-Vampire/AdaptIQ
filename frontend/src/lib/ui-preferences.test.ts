import { describe, expect, it } from 'vitest';

import { DEFAULT_UI_PREFERENCES, applyUiPreferences, readUiPreferences, writeUiPreferences } from './ui-preferences';

describe('ui preferences', () => {
  it('defaults to motion enabled', () => {
    expect(readUiPreferences()).toEqual(DEFAULT_UI_PREFERENCES);
  });

  it('persists and reads the reduce-motion choice', () => {
    writeUiPreferences({ reduceMotion: true });
    expect(readUiPreferences()).toEqual({ reduceMotion: true });
  });

  it('applies the choice to the document root', () => {
    applyUiPreferences({ reduceMotion: true });
    expect(document.documentElement.dataset.reduceMotion).toBe('true');

    applyUiPreferences({ reduceMotion: false });
    expect(document.documentElement.dataset.reduceMotion).toBe('false');
  });

  it('ignores a malformed stored value', () => {
    window.localStorage.setItem('adaptiq.ui-preferences', 'not-json');
    expect(readUiPreferences()).toEqual(DEFAULT_UI_PREFERENCES);
  });
});
