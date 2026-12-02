/**
 * Typed access to the frontend environment.
 *
 * Only `VITE_*` variables exist here; anything in this object is shipped to the
 * browser and must never hold a secret. See `frontend/.env.example`.
 */

function readBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') return fallback;
  return value.trim().toLowerCase() !== 'false';
}

function readNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const env = {
  /** FastAPI base URL, including the `/api/v1` prefix. */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8000/api/v1',
  /** Per-request timeout in milliseconds. */
  apiTimeoutMs: readNumber(import.meta.env.VITE_API_TIMEOUT_MS, 15_000),
  /**
   * When true the UI is served from `src/services/mock` fixtures so the
   * interface can be developed before the backend exists. Defaults to true
   * because there is no backend in this repository yet.
   */
  useMockApi: readBoolean(import.meta.env.VITE_USE_MOCK_API, true),
  isDevelopment: import.meta.env.DEV,
} as const;
