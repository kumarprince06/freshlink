/**
 * Single source of truth for URL paths used with React Router.
 *
 * Why centralize routes?
 * - Refactors (e.g. renaming `/admin` → `/console`) touch one file.
 * - Links, redirects, and `NavLink` targets stay consistent.
 * - Future auth guards can import the same paths for allow/deny rules.
 *
 * Convention: `customer.*` = storefront; `admin.*` = back-office shell.
 *
 * We expose both **absolute paths** (`ROUTES`) for `Link`/`navigate`, and **route segments**
 * (`CUSTOMER_SEGMENTS`, `ADMIN_SEGMENTS`) for nested `<Route path="…">` under a layout parent.
 */
export const ROUTES = {
  customer: {
    home: '/',
    cart: '/cart',
    checkout: '/checkout',
    login: '/login',
    register: '/register',
    /** Dynamic order tracking, e.g. `/order/FL2026041100123` */
    order: (orderId: string) => `/order/${encodeURIComponent(orderId)}`,
  },
  admin: {
    root: '/admin',
    dashboard: '/admin/dashboard',
    orders: '/admin/orders',
    products: '/admin/products',
    productsNew: '/admin/products/new',
    categories: '/admin/categories',
    inventory: '/admin/inventory',
    delivery: '/admin/delivery',
    suppliers: '/admin/suppliers',
    analytics: '/admin/analytics',
    profile: '/admin/profile',
    settings: '/admin/settings',
    changePassword: '/admin/change-password',
  },
} as const

/** Nested routes under `/` (parent: `CustomerLayout`). */
export const CUSTOMER_SEGMENTS = {
  cart: 'cart',
  checkout: 'checkout',
  order: 'order/:orderId',
} as const

/** Nested routes under `/admin` (parent: `AdminLayout`). */
export const ADMIN_SEGMENTS = {
  dashboard: 'dashboard',
  orders: 'orders',
  products: 'products',
  productsNew: 'products/new',
  categories: 'categories',
  inventory: 'inventory',
  delivery: 'delivery',
  suppliers: 'suppliers',
  analytics: 'analytics',
  profile: 'profile',
  settings: 'settings',
  changePassword: 'change-password',
} as const
