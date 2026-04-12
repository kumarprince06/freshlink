/**
 * Storefront header: logo, search (placeholder), location, cart with badge, account stub.
 *
 * - Cart badge reads `useCartStore.itemCount()` so it stays in sync with add/remove flows.
 * - On checkout we hide the cart icon to reduce distraction (same route still in layout).
 * - Search is `readOnly` until a search feature + API exist; styling matches the design.
 */
import { Link, useLocation } from 'react-router-dom'
import { LogOut, MapPin, Search, ShoppingCart, User } from 'lucide-react'
import { ROUTES } from '@/constants'
import { useCartStore } from '@/stores/cartStore'
import { useUserStore } from '@/stores/userStore'

export function CustomerNavbar() {
  const count = useCartStore((s) => s.itemCount())
  const profile = useUserStore((s) => s.profile)
  const clearSession = useUserStore((s) => s.clearSession)
  const location = useLocation()
  const onCheckout = location.pathname === ROUTES.customer.checkout

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 lg:px-6">
        <Link
          to={ROUTES.customer.home}
          className="shrink-0 text-xl font-semibold text-customer-primary"
        >
          FreshLink
        </Link>
        <div className="mx-auto hidden min-w-0 max-w-xl flex-1 md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search for vegetables, fruits, fish, meat..."
              className="w-full rounded-full border border-gray-200 py-2 pl-10 pr-4 text-sm outline-none ring-customer-primary/20 focus:ring-2"
              readOnly
              aria-label="Search"
            />
          </div>
        </div>
        <div className="ml-auto flex items-center gap-4 text-sm text-gray-700">
          <span className="hidden items-center gap-1 sm:inline-flex">
            <MapPin className="h-4 w-4 text-gray-500" />
            New York, NY
          </span>
          {!onCheckout && (
            <Link
              to={ROUTES.customer.cart}
              className="relative inline-flex rounded-lg p-2 hover:bg-gray-50"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="h-5 w-5 text-gray-700" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-customer-primary px-1 text-[11px] font-semibold text-white">
                  {count}
                </span>
              )}
            </Link>
          )}
          {profile ? (
            <span className="flex items-center gap-2">
              <span className="hidden max-w-40 truncate text-gray-800 sm:inline" title={profile.name}>
                Hi, {profile.name.split(' ')[0]}
              </span>
              <button
                type="button"
                className="rounded-lg p-2 hover:bg-gray-50"
                aria-label="Sign out"
                onClick={() => clearSession()}
              >
                <LogOut className="h-5 w-5 text-gray-700" />
              </button>
            </span>
          ) : (
            <Link
              to={ROUTES.customer.login}
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              <User className="h-4 w-4 text-gray-600" />
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
