/**
 * Fixed bottom bar summarizing cart count + subtotal with a CTA to the cart page.
 *
 * Hidden when:
 * - User is on checkout (no need to nudge “view cart”), or
 * - Cart is empty (`itemCount === 0`).
 *
 * “Free delivery” hint uses `STICKY_BAR_FREE_DELIVERY_THRESHOLD_INR` vs current subtotal.
 */
import { Link, useLocation } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { ROUTES, STICKY_BAR_FREE_DELIVERY_THRESHOLD_INR } from '@/constants'
import { formatInr } from '@/lib/formatCurrency'
import { useCartStore } from '@/stores/cartStore'

export function StickyCartBar() {
  const location = useLocation()
  const count = useCartStore((s) => s.itemCount())
  const subtotal = useCartStore((s) => s.subtotal())

  if (location.pathname === ROUTES.customer.checkout) return null
  if (count === 0) return null

  const remaining = Math.max(
    0,
    STICKY_BAR_FREE_DELIVERY_THRESHOLD_INR - subtotal,
  )

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <ShoppingCart className="h-5 w-5 shrink-0 text-gray-600" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900">
              {count} items
            </p>
            <p className="text-xs text-gray-500">
              {formatInr(subtotal)}
              {remaining > 0 && (
                <span className="ml-2 text-customer-primary">
                  {formatInr(remaining)} away from free delivery
                </span>
              )}
            </p>
          </div>
        </div>
        <Link
          to={ROUTES.customer.cart}
          className="shrink-0 rounded-full bg-customer-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
        >
          View Cart
        </Link>
      </div>
    </div>
  )
}
