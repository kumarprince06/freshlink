/**
 * JSON response shapes for `public/mock/*.json` and future REST payloads.
 *
 * Keeping types here (instead of inline in components) lets `api/mock.ts` and pages
 * share one contract — when the backend arrives, validate responses (e.g. Zod) and
 * map into these interfaces or evolve them in one place.
 */
export type OrderStatus =
  | 'Delivered'
  | 'In Transit'
  | 'Processing'
  | 'Cancelled'

/** `/mock/dashboard.json` — admin home KPIs + chart series + recent rows */
export interface DashboardPayload {
  stats: Array<{
    label: string
    value: string
    change: number
    icon: string
  }>
  revenueByMonth: Array<{ month: string; value: number }>
  ordersByWeekday: Array<{ day: string; count: number }>
  recentOrders: Array<{
    id: string
    customer: string
    items: number
    amount: number
    status: OrderStatus
    time: string
  }>
}

/** `/mock/orders.json` — paged list + total count for footer copy */
export interface OrdersListPayload {
  items: Array<{
    id: string
    customer: { name: string; email: string }
    items: number
    amount: number
    status: OrderStatus
    date: string
    relativeTime: string
  }>
  total: number
}

/** `/mock/suppliers.json` */
export interface SuppliersPayload {
  items: Array<{
    id: string
    name: string
    email: string
    category: string
    contact: { name: string; phone: string }
    products: number
    rating: number
    status: string
  }>
}

/** `/mock/inventory.json` — summary counts + two alert lists */
export interface InventoryPayload {
  summary: { totalProducts: number; lowStock: number; outOfStock: number }
  lowStock: Array<{
    id: string
    name: string
    category: string
    stock: number
    minStock: number
    image: string
  }>
  outOfStock: Array<{
    id: string
    name: string
    category: string
    lastRestocked: string
    image: string
  }>
}

/** `/mock/delivery.json` — drivers + unassigned orders */
export interface DeliveryPayload {
  drivers: Array<{
    id: string
    name: string
    initials: string
    online: boolean
    deliveriesToday: number
    rating: number
    earnings: number
    busy: boolean
    currentOrderId?: string
  }>
  pending: Array<{
    id: string
    customer: string
    amount: number
    address: string
    distanceKm: number
  }>
}

/** `/mock/analytics.json` — KPIs, dual series chart, pie segments, top products */
export interface AnalyticsPayload {
  stats: Array<{ label: string; value: string; icon: string }>
  trend: Array<{ month: string; sales: number; orders: number }>
  categoryPie: Array<{ name: string; value: number; fill: string }>
  topProducts: Array<{
    name: string
    units: number
    revenue: number
    trend: number
  }>
}

/** `/mock/catalog.json` — storefront categories + product grid */
export interface CatalogPayload {
  categories: Array<{
    id: string
    name: string
    image: string
    icon: string
  }>
  products: Array<{
    id: string
    name: string
    price: number
    image: string
    discountPercent?: number
    badge?: string
  }>
}
