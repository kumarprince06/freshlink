/**
 * Multi-step checkout UI: address, delivery window, payment, order summary.
 *
 * - Form fields are **uncontrolled placeholders** for now — wire to React Hook Form + API
 *   when checkout is implemented for real.
 * - Totals reuse `useCartStore` + `DELIVERY_FEE_INR` (must match cart page).
 * - “Place Order” navigates to tracking using `DEMO_ORDER_ID` until POST /orders exists.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Banknote,
  Building2,
  CreditCard,
  Wallet,
} from 'lucide-react'
import { DEMO_ORDER_ID, DELIVERY_FEE_INR, ROUTES } from '@/constants'
import { formatInr } from '@/lib/formatCurrency'
import { useCartStore } from '@/stores/cartStore'

const timeSlots = ['Today, 2-4 PM', 'Today, 4-6 PM', 'Tomorrow, 10-12 AM']

export function CheckoutPage() {
  const navigate = useNavigate()
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const total = subtotal + DELIVERY_FEE_INR

  const [slot, setSlot] = useState(timeSlots[0])
  const [payment, setPayment] = useState<'card' | 'wallet' | 'bank'>('card')

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
      <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Left column: forms */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Delivery Address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input
                placeholder="First Name"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
              />
              <input
                placeholder="Last Name"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
              />
            </div>
            <input
              placeholder="Phone Number"
              className="mt-4 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
            />
            <input
              placeholder="Street Address"
              className="mt-4 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
            />
            <input
              placeholder="Apartment, Suite, etc."
              className="mt-4 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
            />
            <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr]">
              <input
                placeholder="City"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
              />
              <input
                placeholder="ZIP Code"
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
              />
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Delivery Time</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {timeSlots.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSlot(t)}
                  className={
                    slot === t
                      ? 'rounded-xl border-2 border-customer-primary bg-customer-hero px-4 py-3 text-sm font-medium text-gray-900'
                      : 'rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50'
                  }
                >
                  {t}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Payment Method</h2>
            <div className="mt-4 space-y-2">
              {(
                [
                  { id: 'card' as const, label: 'Credit Card', Icon: CreditCard },
                  { id: 'wallet' as const, label: 'Digital Wallet', Icon: Wallet },
                  { id: 'bank' as const, label: 'Bank Transfer', Icon: Building2 },
                ] as const
              ).map(({ id, label, Icon }) => (
                <label
                  key={id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-100 p-3 hover:bg-gray-50"
                >
                  <input
                    type="radio"
                    name="pay"
                    checked={payment === id}
                    onChange={() => setPayment(id)}
                    className="text-customer-primary"
                  />
                  <Icon className="h-5 w-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-900">{label}</span>
                </label>
              ))}
            </div>
            {payment === 'card' && (
              <div className="mt-4 space-y-3">
                <input
                  placeholder="Card Number"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="MM/YY"
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
                  />
                  <input
                    placeholder="CVV"
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-customer-primary/20 focus:ring-2"
                  />
                </div>
              </div>
            )}
            {payment === 'bank' && (
              <p className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                <Banknote className="h-4 w-4" />
                Bank transfer instructions will be sent after you place the order.
              </p>
            )}
          </section>
        </div>

        {/* Right column: mirrors cart + CTA */}
        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map((i) => (
              <li key={i.productId} className="flex gap-3 text-sm">
                <img
                  src={i.image}
                  alt=""
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">{i.name}</p>
                  <p className="text-gray-500">x{i.qty}</p>
                </div>
                <span className="shrink-0 font-medium">
                  {formatInr(i.price * i.qty)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatInr(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>{formatInr(DELIVERY_FEE_INR)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-customer-primary">{formatInr(total)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.customer.order(DEMO_ORDER_ID))}
            className="mt-6 w-full rounded-xl bg-customer-primary py-3 text-sm font-semibold text-white hover:opacity-95"
          >
            Place Order
          </button>
          <p className="mt-3 text-center text-xs text-gray-500">
            By placing this order, you agree to our terms and conditions.
          </p>
        </aside>
      </div>
    </div>
  )
}
