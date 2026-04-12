/**
 * Left navigation for the admin area.
 *
 * - Sidebar is `h-screen` with a scrollable middle (`nav`) and a pinned **Log out** footer.
 * - Uses React Router `NavLink` for active styling (brand tint).
 */
import { NavLink, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  ClipboardList,
  FolderTree,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Truck,
  UserCircle,
  Users,
  Warehouse,
} from 'lucide-react'
import { ROUTES } from '@/constants'
import { useUserStore } from '@/stores/userStore'

const links = [
  { to: ROUTES.admin.dashboard, label: 'Dashboard', Icon: LayoutDashboard },
  { to: ROUTES.admin.orders, label: 'Orders', Icon: ClipboardList },
  { to: ROUTES.admin.products, label: 'Products', Icon: Package },
  { to: ROUTES.admin.categories, label: 'Categories', Icon: FolderTree },
  { to: ROUTES.admin.inventory, label: 'Inventory', Icon: Warehouse },
  { to: ROUTES.admin.delivery, label: 'Delivery', Icon: Truck },
  { to: ROUTES.admin.suppliers, label: 'Suppliers', Icon: Users },
  { to: ROUTES.admin.analytics, label: 'Analytics', Icon: BarChart3 },
] as const

const accountLinks = [
  { to: ROUTES.admin.profile, label: 'Profile', Icon: UserCircle },
  { to: ROUTES.admin.settings, label: 'Settings', Icon: Settings },
  { to: ROUTES.admin.changePassword, label: 'Change password', Icon: KeyRound },
] as const

export function AdminSidebar() {
  const navigate = useNavigate()
  const clearSession = useUserStore((s) => s.clearSession)

  function handleLogout() {
    clearSession()
    navigate(ROUTES.customer.login, { replace: true })
  }

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="shrink-0 border-b border-gray-100 px-6 py-6">
        <p className="text-lg font-bold text-brand">FreshLink</p>
        <p className="text-xs text-gray-500">Admin Panel</p>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3">
        {links.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-dark'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              ].join(' ')
            }
          >
            <Icon className="h-5 w-5 shrink-0" strokeWidth={2} />
            {label}
          </NavLink>
        ))}

        <div className="my-3 border-t border-gray-100 pt-3">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Account
          </p>
          {accountLinks.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-dark'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={2} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      <div className="shrink-0 border-t border-gray-100 bg-white p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-5 w-5 shrink-0" strokeWidth={2} />
          Log out
        </button>
      </div>
    </aside>
  )
}
