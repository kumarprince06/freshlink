import type { AuthUser } from '@/types/auth'
import { ROUTES } from '@/constants'

/** Matches backend `Role.name` values (see `AdminUserDataSeeder`, registration). */
export const ROLE = {
  ADMIN: 'admin',
  CUSTOMER: 'customer',
} as const

export function hasAdminRole(roles: string[] | undefined): boolean {
  return roles?.includes(ROLE.ADMIN) ?? false
}

export function hasCustomerRole(roles: string[] | undefined): boolean {
  return roles?.includes(ROLE.CUSTOMER) ?? false
}

/** Where to send someone after login or when they hit “home” while already signed in. */
export function defaultHomeForUser(user: AuthUser | null): string {
  if (!user) return ROUTES.customer.home
  return hasAdminRole(user.roles) ? ROUTES.admin.dashboard : ROUTES.customer.home
}

/**
 * After login: admins go to the admin app (or their intended admin URL). Customers never land on `/admin`.
 */
export function postLoginDestination(fromPath: string | undefined, user: AuthUser): string {
  const from = fromPath && fromPath !== '' ? fromPath : ROUTES.customer.home

  if (hasAdminRole(user.roles)) {
    if (from.startsWith(ROUTES.admin.root)) return from
    return ROUTES.admin.dashboard
  }

  if (from.startsWith(ROUTES.admin.root)) return ROUTES.customer.home
  return from
}
