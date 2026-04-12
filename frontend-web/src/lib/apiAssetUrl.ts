import { getApiBaseUrl } from '@/api/client'

/** Turns a stored path like `/uploads/products/x.jpg` into a full URL for `<img src>`. */
export function apiAssetUrl(path: string | null | undefined): string {
  if (!path || !path.trim()) return ''
  const p = path.trim()
  if (p.startsWith('http://') || p.startsWith('https://')) return p
  const base = getApiBaseUrl()
  if (!base) return p
  return `${base}${p.startsWith('/') ? '' : '/'}${p}`
}
