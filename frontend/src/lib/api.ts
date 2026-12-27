export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...init });
  const text = await r.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* non-JSON body, e.g. a proxy error page */ }
  if (!r.ok) {
    const msg = (data as { error?: unknown } | null)?.error;
    throw new Error(typeof msg === 'string' ? msg : `Request failed (${r.status})`);
  }
  return data as T;
}
