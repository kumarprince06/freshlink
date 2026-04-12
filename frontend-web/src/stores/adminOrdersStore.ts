/**
 * UI-only state for the **Orders** admin table (search, status filter, pagination).
 *
 * Keeps list concerns out of the route component so `OrdersPage` stays mostly presentational.
 * Server state (orders array) still loads via `fetchOrdersList` in the page; this store
 * only tracks client-side filters.
 */
import { create } from 'zustand'

interface AdminOrdersState {
  search: string
  statusFilter: string
  page: number
  setSearch: (v: string) => void
  setStatusFilter: (v: string) => void
  setPage: (p: number) => void
}

export const useAdminOrdersStore = create<AdminOrdersState>((set) => ({
  search: '',
  statusFilter: 'all',
  page: 1,
  setSearch: (search) => set({ search, page: 1 }),
  setStatusFilter: (statusFilter) => set({ statusFilter, page: 1 }),
  setPage: (page) => set({ page }),
}))
