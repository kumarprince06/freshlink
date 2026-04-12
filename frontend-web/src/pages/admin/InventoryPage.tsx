/**
 * Inventory overview: three summary cards + two alert lists (low stock / out of stock).
 *
 * Data: `fetchInventory()` → `/mock/inventory.json` (`summary`, `lowStock`, `outOfStock`).
 * Action buttons (Restock / Order Now) are UI-only until wired to mutations.
 */
import { useEffect, useState } from 'react'
import { AlertTriangle, Box, TrendingDown } from 'lucide-react'
import { fetchInventory } from '@/api/mock'
import type { InventoryPayload } from '@/types/api'

export function InventoryPage() {
  const [data, setData] = useState<InventoryPayload | null>(null)

  useEffect(() => {
    fetchInventory().then(setData).catch(console.error)
  }, [])

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        Loading inventory…
      </div>
    )
  }

  const cards = [
    {
      label: 'Total Products',
      value: data.summary.totalProducts,
      icon: Box,
      accent: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Low Stock',
      value: data.summary.lowStock,
      icon: TrendingDown,
      accent: 'bg-orange-100 text-orange-600',
    },
    {
      label: 'Out of Stock',
      value: data.summary.outOfStock,
      icon: AlertTriangle,
      accent: 'bg-red-100 text-red-600',
    },
  ] as const

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
        <p className="mt-1 text-gray-500">Monitor and manage stock levels</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className={`mb-3 inline-flex rounded-xl p-2.5 ${c.accent}`}>
              <c.icon className="h-6 w-6" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{c.value}</p>
            <p className="text-sm text-gray-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4">
          <div className="flex items-start gap-2">
            <TrendingDown className="mt-0.5 h-5 w-5 text-orange-500" />
            <div>
              <h2 className="font-semibold text-gray-900">Low Stock Alert</h2>
              <p className="text-sm text-gray-500">Items below minimum threshold</p>
            </div>
          </div>
          <div className="space-y-3">
            {data.lowStock.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-orange-100 bg-orange-50/50 p-4"
              >
                <img
                  src={item.image}
                  alt=""
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-500">{item.category}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-orange-600">{item.stock}</p>
                  <p className="text-xs text-gray-500">Min: {item.minStock}</p>
                </div>
                <button
                  type="button"
                  className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
                >
                  Restock
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-red-500" />
            <div>
              <h2 className="font-semibold text-gray-900">Out of Stock</h2>
              <p className="text-sm text-gray-500">
                Items requiring immediate attention
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {data.outOfStock.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-red-100 bg-red-50/50 p-4"
              >
                <img
                  src={item.image}
                  alt=""
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-500">{item.category}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Last restocked: {item.lastRestocked}
                  </p>
                </div>
                <button
                  type="button"
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  Order Now
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
