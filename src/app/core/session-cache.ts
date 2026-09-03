/**
 * Small `sessionStorage`-backed cache for parsed API responses (see CLAUDE.md's
 * prerendering invariant: this file must be safe to import on the server).
 *
 * `sessionStorage` does not exist during prerendering, so every function here takes the
 * caller's already-resolved `isPlatformBrowser(inject(PLATFORM_ID))` result rather than
 * calling `inject()` itself — that keeps these usable from RxJS operator callbacks, which
 * run outside Angular's injection context. Every access is wrapped in try/catch: Safari
 * private mode and browsers with site data blocked throw on `sessionStorage` access, and a
 * cache miss must never fail a build or a request.
 */

interface CacheEnvelope<T> {
  value: T;
  storedAt: number;
}

/**
 * Returns the cached value stored under `key` if it exists and is younger than `ttlMs`,
 * otherwise `null`. No-op on the server or when storage access throws.
 */
export function readCache<T>(key: string, ttlMs: number, isBrowser: boolean): T | null {
  if (!isBrowser) return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;

    const envelope = JSON.parse(raw) as Partial<CacheEnvelope<T>>;
    if (typeof envelope.storedAt !== 'number' || envelope.value === undefined) return null;
    if (Date.now() - envelope.storedAt > ttlMs) return null;

    return envelope.value;
  } catch {
    return null;
  }
}

/**
 * Stores `value` under `key` with the current timestamp. No-op on the server or when
 * storage access throws (quota exceeded, private mode, blocked site data).
 */
export function writeCache<T>(key: string, value: T, isBrowser: boolean): void {
  if (!isBrowser) return;
  try {
    const envelope: CacheEnvelope<T> = { value, storedAt: Date.now() };
    sessionStorage.setItem(key, JSON.stringify(envelope));
  } catch {
    // Ignore — a failed write just means the next load re-fetches.
  }
}
