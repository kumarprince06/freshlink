/**
 * Mock data loaders used until a real API exists.
 *
 * Each function GETs a JSON file from `public/mock/` (served at `/mock/...` by Vite
 * or your static host). Requests use `baseURL: ''` so they stay same-origin even when
 * `VITE_API_BASE_URL` points at the Spring backend for real `/api` calls.
 * Swapping to real endpoints later: keep the same function names and return types;
 * only replace the `apiClient.get` URL or add a `/api` base in `client.ts`.
 */
import { apiClient } from './client'
import type {
  AnalyticsPayload,
  CatalogPayload,
  DashboardPayload,
  DeliveryPayload,
  InventoryPayload,
  OrdersListPayload,
  SuppliersPayload,
} from '@/types/api'

const mockPath = (file: string) => `/mock/${file}`

/** Same-origin only: `public/mock/*.json` is served by Vite / the static host, not `VITE_API_BASE_URL`. */
const mockOpts = { baseURL: '' as const }

export async function fetchDashboard() {
  const { data } = await apiClient.get<DashboardPayload>(
    mockPath('dashboard.json'),
    mockOpts,
  )
  return data
}

export async function fetchOrdersList() {
  const { data } = await apiClient.get<OrdersListPayload>(
    mockPath('orders.json'),
    mockOpts,
  )
  return data
}

export async function fetchSuppliers() {
  const { data } = await apiClient.get<SuppliersPayload>(
    mockPath('suppliers.json'),
    mockOpts,
  )
  return data
}

export async function fetchInventory() {
  const { data } = await apiClient.get<InventoryPayload>(
    mockPath('inventory.json'),
    mockOpts,
  )
  return data
}

export async function fetchDelivery() {
  const { data } = await apiClient.get<DeliveryPayload>(
    mockPath('delivery.json'),
    mockOpts,
  )
  return data
}

export async function fetchAnalytics() {
  const { data } = await apiClient.get<AnalyticsPayload>(
    mockPath('analytics.json'),
    mockOpts,
  )
  return data
}

export async function fetchCatalog() {
  const { data } = await apiClient.get<CatalogPayload>(
    mockPath('catalog.json'),
    mockOpts,
  )
  return data
}
