/**
 * Admin CRUD for product categories (`categories` table). Same data as `GET /api/v1/categories` on Add Product.
 */
import { useCallback, useEffect, useState } from 'react'
import { FolderTree, Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import { createCategory, deleteCategory, updateCategory } from '@/api/categories'
import { fetchCategories } from '@/api/products'
import type { CategoryDto } from '@/types/product'

export function CategoriesPage() {
  const [rows, setRows] = useState<CategoryDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [savingId, setSavingId] = useState<number | null>(null)

  const load = useCallback(async () => {
    setError(null)
    const list = await fetchCategories()
    setRows(list)
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    load()
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load categories.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [load])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const n = newName.trim()
    if (!n) return
    setAdding(true)
    setError(null)
    try {
      const created = await createCategory(n)
      setRows((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })))
      setNewName('')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not create category.')
    } finally {
      setAdding(false)
    }
  }

  function startEdit(c: CategoryDto) {
    setEditingId(c.id)
    setEditName(c.name)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditName('')
  }

  async function saveEdit() {
    if (editingId == null) return
    const n = editName.trim()
    if (!n) return
    setSavingId(editingId)
    setError(null)
    try {
      const updated = await updateCategory(editingId, n)
      setRows((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
      )
      cancelEdit()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update category.')
    } finally {
      setSavingId(null)
    }
  }

  async function handleDelete(c: CategoryDto) {
    const ok = window.confirm(`Delete category "${c.name}"? Products using it must be reassigned first.`)
    if (!ok) return
    setError(null)
    try {
      await deleteCategory(c.id)
      setRows((prev) => prev.filter((r) => r.id !== c.id))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not delete category.')
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden />
        Loading categories…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="mt-1 text-gray-500">
            Manage product categories. These appear in the Add Product form and are stored in the database.
            Seed defaults (Vegetables, Fruits, Fish, Meat) are created on server startup if missing.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-end"
      >
        <div className="min-w-0 flex-1">
          <label htmlFor="new-cat" className="block text-sm font-medium text-gray-700">
            New category name
          </label>
          <input
            id="new-cat"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Dairy"
            className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2"
          />
        </div>
        <button
          type="submit"
          disabled={adding || !newName.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-dark disabled:opacity-60"
        >
          {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add category
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3 w-40">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                    No categories yet. Add one above, or restart the server to run the seed.
                  </td>
                </tr>
              ) : (
                rows.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50/80">
                    <td className="px-6 py-4 font-mono text-xs text-gray-500">{c.id}</td>
                    <td className="px-6 py-4">
                      {editingId === c.id ? (
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full max-w-md rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-brand/30 focus:ring-2"
                          autoFocus
                        />
                      ) : (
                        <span className="inline-flex items-center gap-2 font-medium text-gray-900">
                          <FolderTree className="h-4 w-4 text-gray-400" aria-hidden />
                          {c.name}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === c.id ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={saveEdit}
                            disabled={savingId === c.id || !editName.trim()}
                            className="rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-dark disabled:opacity-60"
                          >
                            {savingId === c.id ? 'Saving…' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(c)}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            aria-label="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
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
