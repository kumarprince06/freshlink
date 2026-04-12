import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { hasAdminRole } from '@/lib/roles'
import { useUserStore } from '@/stores/userStore'

interface RequireAdminProps {
  children: ReactNode
}

/** Allows `/admin/*` only for signed-in users whose roles include `admin`. */
export function RequireAdmin({ children }: RequireAdminProps) {
  const location = useLocation()
  const profile = useUserStore((s) => s.profile)

  if (!profile) {
    return (
      <Navigate to={ROUTES.customer.login} replace state={{ from: location }} />
    )
  }

  if (!hasAdminRole(profile.roles)) {
    return <Navigate to={ROUTES.customer.home} replace />
  }

  return <>{children}</>
}
