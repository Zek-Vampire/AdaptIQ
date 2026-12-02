/**
 * Interface preferences that can live in this browser.
 *
 * Only preferences that work without a backend belong here. Everything stored
 * in this module is applied on start-up and again whenever it changes.
 */

const STORAGE_KEY = 'adaptiq.ui-preferences';

export interface UiPreferences {
  /** Explicit in-product preference on top of the OS setting. */
  reduceMotion: boolean;
}

export const DEFAULT_UI_PREFERENCES: UiPreferences = { reduceMotion: false };

export function readUiPreferences(): UiPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_UI_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UiPreferences>;
    return { reduceMotion: parsed.reduceMotion === true };
  } catch {
    return DEFAULT_UI_PREFERENCES;
  }
}

export function writeUiPreferences(preferences: UiPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). The preference
    // still applies to the current page.
  }
}

/** Applies the preference to the document so CSS can honour it. */
export function applyUiPreferences(preferences: UiPreferences): void {
  document.documentElement.dataset.reduceMotion = String(preferences.reduceMotion);
}
