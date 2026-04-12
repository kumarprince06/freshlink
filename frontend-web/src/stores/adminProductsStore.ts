/**
 * UI-only state for the **Products** admin table (search + category + stock status filters).
 *
 * Product rows are fetched in `ProductsPage`; this store holds filter inputs only so
 * future API query params can mirror the same fields without rewriting the component.
 */
import { create } from 'zustand'

interface AdminProductsState {
  search: string
  categoryFilter: string
  statusFilter: string
  setSearch: (v: string) => void
  setCategoryFilter: (v: string) => void
  setStatusFilter: (v: string) => void
}

export const useAdminProductsStore = create<AdminProductsState>((set) => ({
  search: '',
  categoryFilter: 'all',
  statusFilter: 'all',
  setSearch: (search) => set({ search }),
  setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
}))
