import { describe, expect, it } from 'vitest';

import {
  DEFAULT_EDITOR_PREFERENCES,
  EDITOR_PREFERENCES_STORAGE_KEY,
  normaliseEditorPreferences,
  readEditorPreferences,
  writeEditorPreferences,
} from './editor-preferences';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    raw: values,
  };
}

describe('normaliseEditorPreferences', () => {
  it('falls back to defaults for unknown input', () => {
    expect(normaliseEditorPreferences(null)).toEqual(DEFAULT_EDITOR_PREFERENCES);
    expect(normaliseEditorPreferences('nope')).toEqual(DEFAULT_EDITOR_PREFERENCES);
    expect(normaliseEditorPreferences({})).toEqual(DEFAULT_EDITOR_PREFERENCES);
  });

  it('rejects out-of-range font and tab sizes field by field', () => {
    expect(normaliseEditorPreferences({ fontSize: 999, tabSize: 3, wordWrap: 'on' })).toEqual({
      fontSize: DEFAULT_EDITOR_PREFERENCES.fontSize,
      wordWrap: 'on',
      tabSize: DEFAULT_EDITOR_PREFERENCES.tabSize,
    });
  });

  it('keeps a valid combination', () => {
    expect(normaliseEditorPreferences({ fontSize: 20, tabSize: 2, wordWrap: 'off' })).toEqual({
      fontSize: 20,
      wordWrap: 'off',
      tabSize: 2,
    });
  });
});

describe('editor preference storage', () => {
  it('defaults when nothing has been stored', () => {
    expect(readEditorPreferences(memoryStorage())).toEqual(DEFAULT_EDITOR_PREFERENCES);
  });

  it('round-trips a saved preference', () => {
    const storage = memoryStorage();
    writeEditorPreferences({ fontSize: 18, wordWrap: 'off', tabSize: 8 }, storage);
    expect(JSON.parse(storage.raw.get(EDITOR_PREFERENCES_STORAGE_KEY) as string)).toEqual({
      fontSize: 18,
      wordWrap: 'off',
      tabSize: 8,
    });
    expect(readEditorPreferences(storage)).toEqual({ fontSize: 18, wordWrap: 'off', tabSize: 8 });
  });

  it('survives corrupt or hostile stored values', () => {
    const storage = memoryStorage();
    storage.setItem(EDITOR_PREFERENCES_STORAGE_KEY, '{not json');
    expect(readEditorPreferences(storage)).toEqual(DEFAULT_EDITOR_PREFERENCES);

    storage.setItem(EDITOR_PREFERENCES_STORAGE_KEY, JSON.stringify({ fontSize: 12, wordWrap: 'sideways' }));
    expect(readEditorPreferences(storage)).toEqual({
      fontSize: 12,
      wordWrap: 'on',
      tabSize: DEFAULT_EDITOR_PREFERENCES.tabSize,
    });
  });
});
