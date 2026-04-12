/**
 * Orders list with search, status filter, client-side pagination, export placeholder.
 *
 * - Server payload: `fetchOrdersList()` → `/mock/orders.json` (`OrdersListPayload`).
 * - UI filters live in `useAdminOrdersStore` (search string, status, page index).
 * - `useMemo` recomputes filtered rows whenever payload or filters change; slice applies `PAGE_SIZE`.
 * - Footer “Showing X of Y” uses JSON `total` (mock catalog size), not `filtered.length`.
 */
import { useEffect, useMemo, useState } from 'react'
import { Download, Filter, Search } from 'lucide-react'
import { fetchOrdersList } from '@/api/mock'
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge'
import { formatInr } from '@/lib/formatCurrency'
import { useAdminOrdersStore } from '@/stores/adminOrdersStore'
import type { OrdersListPayload } from '@/types/api'

const PAGE_SIZE = 6

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function OrdersPage() {
  const [payload, setPayload] = useState<OrdersListPayload | null>(null)
  const { search, statusFilter, page, setSearch, setStatusFilter, setPage } =
    useAdminOrdersStore()

  useEffect(() => {
    fetchOrdersList().then(setPayload).catch(console.error)
  }, [])

  const filtered = useMemo(() => {
    if (!payload) return []
    return payload.items.filter((o) => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q)
      const matchStatus =
        statusFilter === 'all' || o.status === statusFilter
      return matchSearch && matchStatus
    })
  }, [payload, search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageSafe = Math.min(page, totalPages)
  const slice = filtered.slice(
    (pageSafe - 1) * PAGE_SIZE,
    pageSafe * PAGE_SIZE,
  )

  if (!payload) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        Loading orders…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders Management</h1>
          <p className="mt-1 text-gray-500">View and manage all orders</p>
        </div>
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-dark"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none ring-brand/30 focus:ring-2"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2"
          >
            <option value="all">All Status</option>
            <option value="Delivered">Delivered</option>
            <option value="In Transit">In Transit</option>
            <option value="Processing">Processing</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-6 py-3">Order ID</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Items</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Date &amp; Time</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {slice.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50/80">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    #{o.id}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{o.customer.name}</p>
                    <p className="text-xs text-gray-500">{o.customer.email}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{o.items}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {formatInr(o.amount)}
                  </td>
                  <td className="px-6 py-4">
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-900">{formatDate(o.date)}</p>
                    <p className="text-xs text-gray-500">{formatTime(o.date)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      className="text-sm font-medium text-brand hover:underline"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing {slice.length} of {payload.total.toLocaleString()} orders
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={pageSafe <= 1}
              onClick={() => setPage(pageSafe - 1)}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={
                  n === pageSafe
                    ? 'flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-medium text-white'
                    : 'flex h-9 w-9 items-center justify-center rounded-full text-sm text-gray-600 hover:bg-gray-100'
                }
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              disabled={pageSafe >= totalPages}
              onClick={() => setPage(pageSafe + 1)}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
