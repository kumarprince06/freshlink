import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { hasAdminRole } from '@/lib/roles'
import { useUserStore } from '@/stores/userStore'

interface CustomerShellGateProps {
  children: ReactNode
}

/**
 * Admins are restricted to the back-office: visiting the storefront shell redirects to the dashboard.
 * Guests and customers render normally.
 */
export function CustomerShellGate({ children }: CustomerShellGateProps) {
  const profile = useUserStore((s) => s.profile)

  if (profile && hasAdminRole(profile.roles)) {
    return <Navigate to={ROUTES.admin.dashboard} replace />
  }

  return <>{children}</>
}
