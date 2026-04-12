/**
 * Shopping cart: editable lines + order summary (subtotal, delivery fee, total).
 *
 * State: all lines live in `useCartStore` (not duplicated here).
 * Pricing: `DELIVERY_FEE_INR` from `@/constants` — same as checkout for consistency.
 * Empty state links back to `ROUTES.customer.home`.
 */
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  DELIVERY_FEE_INR,
  FREE_DELIVERY_MIN_SUBTOTAL_INR,
  ROUTES,
} from '@/constants'
import { formatInr } from '@/lib/formatCurrency'
import { useCartStore } from '@/stores/cartStore'

export function CartPage() {
  const items = useCartStore((s) => s.items)
  const setQty = useCartStore((s) => s.setQty)
  const removeItem = useCartStore((s) => s.removeItem)
  const subtotal = useCartStore((s) => s.subtotal())

  const total = subtotal + DELIVERY_FEE_INR

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
      <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((line) => (
            <div
              key={line.productId}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <img
                src={line.image}
                alt=""
                className="h-20 w-20 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-900">{line.name}</p>
                <p className="text-sm font-medium text-customer-primary">
                  {formatInr(line.price)}
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-full border border-gray-200 bg-gray-50 px-2 py-1">
                <button
                  type="button"
                  className="rounded-full p-1.5 hover:bg-gray-200"
                  onClick={() => setQty(line.productId, line.qty - 1)}
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[2ch] text-center text-sm font-medium">
                  {line.qty}
                </span>
                <button
                  type="button"
                  className="rounded-full p-1.5 hover:bg-gray-200"
                  onClick={() => setQty(line.productId, line.qty + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <p className="w-24 text-right text-lg font-bold text-gray-900">
                {formatInr(line.price * line.qty)}
              </p>
              <button
                type="button"
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                onClick={() => removeItem(line.productId)}
                aria-label="Remove item"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
          {items.length === 0 && (
            <p className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-gray-500">
              Your cart is empty.{' '}
              <Link
                to={ROUTES.customer.home}
                className="font-medium text-customer-primary"
              >
                Continue shopping
              </Link>
            </p>
          )}
        </div>

        <div className="h-fit rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatInr(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>{formatInr(DELIVERY_FEE_INR)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-3 text-lg font-bold">
              <span>Total</span>
              <span className="text-customer-primary">{formatInr(total)}</span>
            </div>
          </div>
          <Link
            to={ROUTES.customer.checkout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-customer-primary py-3 text-sm font-semibold text-white hover:opacity-95"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
          <div className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-center text-xs text-brand-dark">
            Free delivery on orders over {formatInr(FREE_DELIVERY_MIN_SUBTOTAL_INR)}
          </div>
        </div>
      </div>
    </div>
  )
}
