import { staticApi } from './staticApi';

const forceStatic = import.meta.env.VITE_STATIC_API === 'true';

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  if (forceStatic) return staticApi<T>(url, init);
  try {
    const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...init });
    const contentType = r.headers.get('content-type') ?? '';
    const text = await r.text();
    let data: unknown = null;
    try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON body, e.g. a proxy error page */ }

    if (!r.ok && !contentType.includes('application/json') && (r.status === 404 || r.status === 502 || r.status === 503)) {
      return staticApi<T>(url, init);
    }
    if (!r.ok) {
      const msg = (data as { error?: unknown } | null)?.error;
      throw new Error(typeof msg === 'string' ? msg : `Request failed (${r.status})`);
    }
    if (!contentType.includes('application/json') && text.trim().startsWith('<')) {
      return staticApi<T>(url, init);
    }
    return data as T;
  } catch (err) {
    if (err instanceof TypeError) return staticApi<T>(url, init);
    throw err;
  }
}
