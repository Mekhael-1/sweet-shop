export function readJSON<T>(key: string, fallback: T, valid: (v: unknown) => v is T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const v: unknown = JSON.parse(raw);
    return valid(v) ? v : fallback;
  } catch { return fallback; } // corrupted JSON or storage blocked
}
export function writeJSON(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode / quota: ignore */ }
}
export interface Profile { name: string; phone: string }
export const readProfile = (): Profile => readJSON<Profile>('profile', { name: '', phone: '' },
  (v): v is Profile => typeof (v as Profile | null)?.name === 'string' && typeof (v as Profile | null)?.phone === 'string');
