/**
 * Suppliers directory: contact info, category pill, rating, active/inactive badge.
 *
 * Data: `fetchSuppliers()` → `/mock/suppliers.json`.
 */
import { useEffect, useState } from 'react'
import { Mail, Phone, Star, UserPlus } from 'lucide-react'
import { fetchSuppliers } from '@/api/mock'
import type { SuppliersPayload } from '@/types/api'

export function SuppliersPage() {
  const [data, setData] = useState<SuppliersPayload | null>(null)

  useEffect(() => {
    fetchSuppliers().then(setData).catch(console.error)
  }, [])

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        Loading suppliers…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suppliers Management</h1>
          <p className="mt-1 text-gray-500">Manage your supplier relationships</p>
        </div>
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-dark"
        >
          <UserPlus className="h-4 w-4" />
          Add Supplier
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-6 py-3">Supplier</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Contact Person</th>
                <th className="px-6 py-3">Products</th>
                <th className="px-6 py-3">Rating</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.items.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50/80">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-900">{s.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                      <Mail className="h-3.5 w-3.5" />
                      {s.email}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                      {s.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{s.contact.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                      <Phone className="h-3.5 w-3.5" />
                      {s.contact.phone}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{s.products}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 font-medium text-gray-900">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {s.rating}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={
                        s.status === 'Active'
                          ? 'inline-flex rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800'
                          : 'inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700'
                      }
                    >
                      {s.status}
                    </span>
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
      </div>
    </div>
  )
}
