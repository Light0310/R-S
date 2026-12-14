export function apiUrl(path: string): string {
  const rawBase = import.meta.env.VITE_API_URL;
  const trimmed = typeof rawBase === 'string' ? rawBase.trim().replace(/\/+$/, '') : '';
  const base = /^https?:\/\//i.test(trimmed) ? trimmed : '';
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}
