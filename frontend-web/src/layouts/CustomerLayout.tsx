/**
 * Shell for storefront routes: top nav, page content, optional sticky cart bar.
 *
 * - Bottom padding on `<main>` when the cart has items avoids content hiding behind
 *   `StickyCartBar` (fixed to the viewport bottom).
 * - `setRole('customer')` pairs with `AdminLayout` for future role-based redirects.
 */
import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { CustomerNavbar } from '@/components/customer/CustomerNavbar'
import { StickyCartBar } from '@/components/customer/StickyCartBar'
import { useCartStore } from '@/stores/cartStore'
import { useUserStore } from '@/stores/userStore'

export function CustomerLayout() {
  const setRole = useUserStore((s) => s.setRole)
  const count = useCartStore((s) => s.itemCount())

  useEffect(() => {
    setRole('customer')
  }, [setRole])

  return (
    <div className="min-h-screen bg-gray-50">
      <CustomerNavbar />
      <main className={count > 0 ? 'pb-24' : undefined}>
        <Outlet />
      </main>
      <StickyCartBar />
    </div>
  )
}
