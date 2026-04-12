import Cookies from 'js-cookie'
import type { AuthUser } from '@/types/auth'

const ACCESS = 'freshlink_access_token'
const REFRESH = 'freshlink_refresh_token'
const USER = 'freshlink_user'

/** Defaults if the API omits TTL (ms). */
const DEFAULT_ACCESS_MS = 86_400_000
const DEFAULT_REFRESH_MS = 604_800_000

function cookieBaseOptions(): Cookies.CookieAttributes {
  const secure =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
  return {
    path: '/',
    sameSite: 'lax',
    ...(secure ? { secure: true } : {}),
  }
}

function migrateLegacyLocalStorage(): void {
  if (typeof window === 'undefined') return
  try {
    const at = localStorage.getItem(ACCESS)
    const rt = localStorage.getItem(REFRESH)
    const raw = localStorage.getItem(USER)
    if (!at || !rt || !raw) return
    const user = JSON.parse(raw) as AuthUser
    persistAuth({
      accessToken: at,
      refreshToken: rt,
      user,
      accessExpiresInMs: DEFAULT_ACCESS_MS,
      refreshExpiresInMs: DEFAULT_REFRESH_MS,
    })
    localStorage.removeItem(ACCESS)
    localStorage.removeItem(REFRESH)
    localStorage.removeItem(USER)
  } catch {
    /* ignore corrupt legacy data */
  }
}

export function persistAuth(tokens: {
  accessToken: string
  refreshToken: string
  user: AuthUser
  accessExpiresInMs?: number
  refreshExpiresInMs?: number
}): void {
  if (typeof window === 'undefined') return

  const base = cookieBaseOptions()
  const accessMs = tokens.accessExpiresInMs ?? DEFAULT_ACCESS_MS
  const refreshMs = tokens.refreshExpiresInMs ?? DEFAULT_REFRESH_MS

  Cookies.set(ACCESS, tokens.accessToken, {
    ...base,
    expires: new Date(Date.now() + accessMs),
  })
  Cookies.set(REFRESH, tokens.refreshToken, {
    ...base,
    expires: new Date(Date.now() + refreshMs),
  })
  Cookies.set(USER, JSON.stringify(tokens.user), {
    ...base,
    expires: new Date(Date.now() + refreshMs),
  })
}

export function clearPersistedAuth(): void {
  if (typeof window === 'undefined') return
  const base = { path: '/' as const }
  Cookies.remove(ACCESS, base)
  Cookies.remove(REFRESH, base)
  Cookies.remove(USER, base)
}

export function readPersistedAuth(): {
  accessToken: string | null
  refreshToken: string | null
  user: AuthUser | null
} {
  if (typeof window === 'undefined') {
    return { accessToken: null, refreshToken: null, user: null }
  }
  migrateLegacyLocalStorage()
  try {
    const accessToken = Cookies.get(ACCESS) ?? null
    const refreshToken = Cookies.get(REFRESH) ?? null
    const raw = Cookies.get(USER)
    const user = raw ? (JSON.parse(raw) as AuthUser) : null
    return { accessToken, refreshToken, user }
  } catch {
    return { accessToken: null, refreshToken: null, user: null }
  }
}

/** Bearer token for axios; same value as persisted access JWT. */
export function getAccessToken(): string | undefined {
  if (typeof window === 'undefined') return undefined
  return Cookies.get(ACCESS)
}
