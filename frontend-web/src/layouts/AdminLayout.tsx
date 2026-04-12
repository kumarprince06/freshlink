/**
 * Shell for all `/admin/*` routes: fixed-height left column + scrollable `<main>` only.
 *
 * Root uses `h-screen overflow-hidden` so the sidebar stays viewport-aligned; `min-h-0` on flex
 * children lets the main pane scroll independently. See `AdminSidebar` for nav scroll + pinned logout.
 */
import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { useUserStore } from '@/stores/userStore'

export function AdminLayout() {
  const setRole = useUserStore((s) => s.setRole)

  useEffect(() => {
    setRole('admin')
  }, [setRole])

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <AdminSidebar />
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
