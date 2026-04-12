/**
 * Post-checkout order status: timeline, ETA banner, driver card, map placeholder, items recap.
 *
 * - `orderId` comes from the URL (`/order/:orderId`); falls back to copy text if missing.
 * - Timeline is **static demo** (`ACTIVE_INDEX`) — replace with API-driven step + timestamps.
 * - Line items + total still read from `useCartStore` for demo continuity (real app would
 *   fetch order by id only).
 */
import { Link, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  Clock,
  Home,
  MapPin,
  Package,
  Phone,
  Truck,
} from 'lucide-react'
import { DEMO_ORDER_ID, DELIVERY_FEE_INR, ROUTES } from '@/constants'
import { formatInr } from '@/lib/formatCurrency'
import { useCartStore } from '@/stores/cartStore'

const steps = [
  { key: 'placed', label: 'Order Placed', time: '10:30 AM', Icon: CheckCircle2 },
  { key: 'confirmed', label: 'Order Confirmed', time: '10:35 AM', Icon: CheckCircle2 },
  { key: 'prep', label: 'Being Prepared', time: '10:42 AM', Icon: Package },
  { key: 'out', label: 'Out for Delivery', Icon: Truck },
  { key: 'done', label: 'Delivered', Icon: Home },
] as const

/** Which step is highlighted as “current” in the vertical timeline (0-based). */
const ACTIVE_INDEX = 2

export function OrderTrackingPage() {
  const { orderId } = useParams()
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const total = subtotal + DELIVERY_FEE_INR

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
      <div className="mb-2 flex flex-wrap items-center gap-4">
        <Link
          to={ROUTES.customer.home}
          className="text-sm font-medium text-customer-primary hover:underline"
        >
          ← Back to store
        </Link>
      </div>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-bold text-gray-900">Order Tracking</h1>
          <p className="mt-1 text-gray-500">
            Order #{orderId ?? DEMO_ORDER_ID}
          </p>

          <div className="mt-6 flex items-center gap-3 rounded-xl border border-green-100 bg-brand-50 px-4 py-3 text-green-900">
            <Clock className="h-5 w-5 shrink-0 text-brand" />
            <div>
              <p className="text-sm font-semibold">Estimated Delivery</p>
              <p className="text-sm text-green-800">Today, 2:00 PM - 4:00 PM</p>
            </div>
          </div>

          <div className="relative mt-10 pl-2">
            {steps.map((step, index) => {
              const done = index < ACTIVE_INDEX
              const active = index === ACTIVE_INDEX
              const Icon = step.Icon
              return (
                <div key={step.key} className="relative flex gap-4 pb-10 last:pb-0">
                  {index < steps.length - 1 && (
                    <div
                      className={`absolute left-[15px] top-8 h-[calc(100%-0.5rem)] w-0.5 ${
                        index < ACTIVE_INDEX ? 'bg-brand' : 'bg-gray-200'
                      }`}
                      aria-hidden
                    />
                  )}
                  <div
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      done || active
                        ? 'bg-brand text-white'
                        : 'border-2 border-gray-200 bg-white text-gray-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{step.label}</p>
                    {'time' in step && (
                      <p className="text-sm text-gray-500">{step.time}</p>
                    )}
                    {active && (
                      <p className="text-sm font-medium text-brand">Current step</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Delivery Agent
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-dark">
                JD
              </div>
              <div>
                <p className="font-semibold text-gray-900">John Doe</p>
                <p className="text-sm text-gray-500">4.9 ★ (342 deliveries)</p>
              </div>
            </div>
            <button
              type="button"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              <Phone className="h-4 w-4" />
              Call Driver
            </button>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Live Tracking
            </p>
            <div className="mt-3 flex h-36 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
              <MapPin className="h-8 w-8" />
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Delivery Address
            </p>
            <p className="mt-2 text-sm text-gray-800">
              123 Main Street, Apt 4B
              <br />
              New York, NY 10001
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Order Items
            </p>
            <ul className="mt-3 space-y-3">
              {items.map((i) => (
                <li key={i.productId} className="flex items-center gap-3 text-sm">
                  <img
                    src={i.image}
                    alt=""
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                  <span className="flex-1 font-medium text-gray-900">{i.name}</span>
                  <span className="text-gray-500">x{i.qty}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
              <span className="font-medium text-gray-900">Total</span>
              <span className="text-lg font-bold text-brand">{formatInr(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
