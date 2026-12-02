/**
 * Coding Lab editor preferences.
 *
 * These are presentation-only choices for the local editor surface. They are
 * stored in this browser (like the reduce-motion preference) because there is
 * no editor-settings field in the API contract, and they must never influence
 * how code is executed: Run and Submit still send the source to the backend.
 */

export const EDITOR_FONT_SIZES = [12, 14, 16, 18, 20] as const;
export type EditorFontSize = (typeof EDITOR_FONT_SIZES)[number];

export const EDITOR_TAB_SIZES = [2, 4, 8] as const;
export type EditorTabSize = (typeof EDITOR_TAB_SIZES)[number];

export type EditorWordWrap = 'on' | 'off';

export interface EditorPreferences {
  fontSize: EditorFontSize;
  wordWrap: EditorWordWrap;
  tabSize: EditorTabSize;
}

export const DEFAULT_EDITOR_PREFERENCES: EditorPreferences = {
  fontSize: 14,
  wordWrap: 'on',
  tabSize: 4,
};

export const EDITOR_PREFERENCES_STORAGE_KEY = 'adaptiq.editor-preferences';

export const EDITOR_FONT_SIZE_LABELS: Record<EditorFontSize, string> = {
  12: '12 px',
  14: '14 px',
  16: '16 px',
  18: '18 px',
  20: '20 px',
};

export const EDITOR_TAB_SIZE_LABELS: Record<EditorTabSize, string> = {
  2: '2 spaces',
  4: '4 spaces',
  8: '8 spaces',
};

export const EDITOR_WORD_WRAP_LABELS: Record<EditorWordWrap, string> = {
  on: 'On',
  off: 'Off',
};

function isFontSize(value: unknown): value is EditorFontSize {
  return typeof value === 'number' && (EDITOR_FONT_SIZES as readonly number[]).includes(value);
}

function isTabSize(value: unknown): value is EditorTabSize {
  return typeof value === 'number' && (EDITOR_TAB_SIZES as readonly number[]).includes(value);
}

/**
 * Accepts persisted or partially known input and falls back per field, so a
 * stale or hand-edited localStorage value can never produce an invalid editor
 * configuration (for example a 0px font size).
 */
export function normaliseEditorPreferences(input: unknown): EditorPreferences {
  if (!input || typeof input !== 'object') return DEFAULT_EDITOR_PREFERENCES;
  const candidate = input as Partial<EditorPreferences>;

  return {
    fontSize: isFontSize(candidate.fontSize) ? candidate.fontSize : DEFAULT_EDITOR_PREFERENCES.fontSize,
    wordWrap: candidate.wordWrap === 'off' ? 'off' : 'on',
    tabSize: isTabSize(candidate.tabSize) ? candidate.tabSize : DEFAULT_EDITOR_PREFERENCES.tabSize,
  };
}

export function readEditorPreferences(storage: Pick<Storage, 'getItem'> | null = safeStorage()): EditorPreferences {
  if (!storage) return DEFAULT_EDITOR_PREFERENCES;
  try {
    const raw = storage.getItem(EDITOR_PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_EDITOR_PREFERENCES;
    return normaliseEditorPreferences(JSON.parse(raw));
  } catch {
    return DEFAULT_EDITOR_PREFERENCES;
  }
}

export function writeEditorPreferences(
  preferences: EditorPreferences,
  storage: Pick<Storage, 'setItem'> | null = safeStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(EDITOR_PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). The choice
    // still applies to the current editor instance.
  }
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}
