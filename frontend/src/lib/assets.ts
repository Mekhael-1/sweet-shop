/**
 * Resolves root-relative public asset paths under Vite's `BASE_URL`
 * (e.g. `/` locally and `/sweet-shop/` on GitHub Pages).
 */
export function assetUrl(src?: string): string {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  const base = import.meta.env.BASE_URL || '/';
  const normalized = src.startsWith('/') ? src : `/${src}`;
  if (base === '/') return normalized;
  if (normalized.startsWith(base)) return normalized;
  return `${base.replace(/\/$/, '')}${normalized}`;
}
