/** URL slug from a display name — matches server-side {@code ProductService#slugOrGenerate}. */
export function slugFromName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return ''
  const lower = trimmed.toLowerCase()
  const dashed = lower.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return dashed.length > 0 ? dashed : 'product'
}
