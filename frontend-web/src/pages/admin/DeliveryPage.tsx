/**
 * Delivery ops: driver roster (availability, active order) + pending orders to assign.
 *
 * Data: `fetchDelivery()` → `/mock/delivery.json` (`drivers`, `pending`).
 * “Assign” is a stub — connect to dispatch API later.
 */
import { useEffect, useState } from 'react'
import { MapPin, Star, UserPlus } from 'lucide-react'
import { fetchDelivery } from '@/api/mock'
import { formatInr } from '@/lib/formatCurrency'
import type { DeliveryPayload } from '@/types/api'

export function DeliveryPage() {
  const [data, setData] = useState<DeliveryPayload | null>(null)

  useEffect(() => {
    fetchDelivery().then(setData).catch(console.error)
  }, [])

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        Loading delivery…
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Delivery Management</h1>
          <p className="mt-1 text-gray-500">Manage drivers and assign orders</p>
        </div>
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-dark"
        >
          <UserPlus className="h-4 w-4" />
          Add Driver
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 font-semibold text-gray-900">Active Drivers</h2>
          <div className="space-y-3">
            {data.drivers.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-100 p-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-dark">
                    {d.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-gray-900">{d.name}</span>
                      <span
                        className={
                          d.online
                            ? 'rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800'
                            : 'rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600'
                        }
                      >
                        {d.online ? 'online' : 'offline'}
                      </span>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span>{d.deliveriesToday} deliveries today</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {d.rating}
                      </span>
                      <span>{formatInr(d.earnings)}</span>
                    </p>
                  </div>
                </div>
                <div className="text-right text-sm">
                  {d.busy && d.currentOrderId ? (
                    <>
                      <p className="text-gray-500">Currently delivering</p>
                      <p className="font-semibold text-brand">#{d.currentOrderId}</p>
                    </>
                  ) : (
                    <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-dark">
                      Available
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="font-semibold text-gray-900">Pending Assignment</h2>
            <p className="text-sm text-gray-500">
              {data.pending.length} orders waiting
            </p>
          </div>
          <div className="space-y-3">
            {data.pending.map((o) => (
              <div
                key={o.id}
                className="rounded-xl border border-orange-100 bg-orange-50/80 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-gray-900">#{o.id}</span>
                  <span className="font-bold text-brand">
                    {formatInr(o.amount)}
                  </span>
                </div>
                <p className="mt-2 font-semibold text-gray-900">{o.customer}</p>
                <p className="mt-1 flex items-start gap-1.5 text-sm text-gray-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                  {o.address}
                </p>
                <p className="mt-1 text-xs text-gray-500">{o.distanceKm} km</p>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    className="rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-dark"
                  >
                    Assign
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
