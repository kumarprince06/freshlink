/**
 * Product catalog table: search + category/status filters, image thumbnails, stock badge.
 *
 * Data: `GET /api/v1/admin/products` (admin JWT).
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { fetchAdminProducts } from '@/api/products'
import { ROUTES } from '@/constants'
import { apiAssetUrl } from '@/lib/apiAssetUrl'
import { formatInr } from '@/lib/formatCurrency'
import { useAdminProductsStore } from '@/stores/adminProductsStore'
import type { AdminProductListItem } from '@/types/product'

function StockBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    'In Stock': 'bg-green-100 text-green-800',
    'Low Stock': 'bg-orange-100 text-orange-800',
    'Out of Stock': 'bg-red-100 text-red-800',
    Inactive: 'bg-gray-100 text-gray-700',
  }
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${map[status] ?? 'bg-gray-100 text-gray-800'}`}
    >
      {status}
    </span>
  )
}

export function ProductsPage() {
  const [items, setItems] = useState<AdminProductListItem[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const {
    search,
    categoryFilter,
    statusFilter,
    setSearch,
    setCategoryFilter,
    setStatusFilter,
  } = useAdminProductsStore()

  const load = useCallback(() => {
    setLoadError(null)
    return fetchAdminProducts().then(setItems)
  }, [])

  useEffect(() => {
    load().catch((e: unknown) => {
      setLoadError(e instanceof Error ? e.message : 'Could not load products.')
      setItems([])
    })
  }, [load])

  const categories = useMemo(() => {
    if (!items) return []
    const s = new Set(items.map((p) => p.category).filter(Boolean))
    return Array.from(s).sort((a, b) => a.localeCompare(b))
  }, [items])

  const filtered = useMemo(() => {
    if (!items) return []
    return items.filter((p) => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      const matchCat =
        categoryFilter === 'all' || p.category === categoryFilter
      const matchStatus =
        statusFilter === 'all' || p.status === statusFilter
      return matchSearch && matchCat && matchStatus
    })
  }, [items, search, categoryFilter, statusFilter])

  if (items === null && !loadError) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        Loading products…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products Management</h1>
          <p className="mt-1 text-gray-500">Manage your product catalog</p>
        </div>
        <Link
          to={ROUTES.admin.productsNew}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-dark"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {loadError && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800">
          {loadError}
        </div>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2"
        />
        <div className="flex flex-wrap gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2"
          >
            <option value="all">All Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Price</th>
                <th className="px-6 py-3">Stock</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No products match your filters, or the catalog is empty. Add a product to get started.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/80">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            p.imageUrl
                              ? apiAssetUrl(p.imageUrl)
                              : 'data:image/svg+xml,' +
                                encodeURIComponent(
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect fill="#f3f4f6" width="48" height="48" rx="8"/></svg>',
                                )
                          }
                          alt=""
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <span className="font-medium text-gray-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{p.category || '—'}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {formatInr(p.minPrice)}
                    </td>
                    <td className="px-6 py-4 text-gray-600">{p.stock} units</td>
                    <td className="px-6 py-4">
                      <StockBadge status={p.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                          aria-label="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
