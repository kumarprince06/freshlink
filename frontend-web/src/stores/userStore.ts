/**
 * Global user + auth state. Layouts set `role` for shell context; login persists JWT + profile in cookies
 * (`js-cookie`, see `authStorage.ts`). Tokens remain readable to JS for Bearer headers — not HttpOnly.
 */
import { create } from 'zustand'
import type { AuthUser } from '@/types/auth'
import { clearPersistedAuth, persistAuth, readPersistedAuth } from '@/stores/authStorage'

export type UserRole = 'admin' | 'customer'

const initial = readPersistedAuth()

interface UserState {
  role: UserRole
  setRole: (role: UserRole) => void
  accessToken: string | null
  refreshToken: string | null
  profile: AuthUser | null
  setSession: (tokens: {
    accessToken: string
    refreshToken: string
    user: AuthUser
    accessExpiresInMs?: number
    refreshExpiresInMs?: number
  }) => void
  clearSession: () => void
}

export const useUserStore = create<UserState>((set) => ({
  role: 'customer',
  setRole: (role) => set({ role }),
  accessToken: initial.accessToken,
  refreshToken: initial.refreshToken,
  profile: initial.user,
  setSession: (tokens) => {
    persistAuth({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: tokens.user,
      accessExpiresInMs: tokens.accessExpiresInMs,
      refreshExpiresInMs: tokens.refreshExpiresInMs,
    })
    set({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      profile: tokens.user,
    })
  },
  clearSession: () => {
    clearPersistedAuth()
    set({ accessToken: null, refreshToken: null, profile: null })
  },
}))
