/**
 * Application route table.
 *
 * Structure:
 * - **Customer** routes render inside `CustomerLayout` (navbar + optional sticky cart).
 *   URL prefix: `/` (home, cart, checkout, order tracking).
 * - **Admin** routes render inside `AdminLayout` (sidebar + main scroll area).
 *   URL prefix: `/admin/...`.
 *
 * Unknown paths fall back to the storefront home (`/`).
 *
 * **RBAC:** `CustomerShellGate` keeps admins out of the storefront shell; `RequireAdmin` guards
 * `/admin/*` (login required + `admin` role). See `src/lib/roles.ts`.
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ADMIN_SEGMENTS, CUSTOMER_SEGMENTS, ROUTES } from '@/constants'
import { AdminLayout } from '@/layouts/AdminLayout'
import { CustomerLayout } from '@/layouts/CustomerLayout'
import { AnalyticsPage } from '@/pages/admin/AnalyticsPage'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { DeliveryPage } from '@/pages/admin/DeliveryPage'
import { InventoryPage } from '@/pages/admin/InventoryPage'
import { OrdersPage } from '@/pages/admin/OrdersPage'
import { AddProductPage } from '@/pages/admin/AddProductPage'
import { CategoriesPage } from '@/pages/admin/CategoriesPage'
import { ProductsPage } from '@/pages/admin/ProductsPage'
import { SuppliersPage } from '@/pages/admin/SuppliersPage'
import { AdminChangePasswordPage } from '@/pages/admin/AdminChangePasswordPage'
import { AdminProfilePage } from '@/pages/admin/AdminProfilePage'
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage'
import { CartPage } from '@/pages/customer/CartPage'
import { CheckoutPage } from '@/pages/customer/CheckoutPage'
import { HomePage } from '@/pages/customer/HomePage'
import { OrderTrackingPage } from '@/pages/customer/OrderTrackingPage'
import { CustomerShellGate } from '@/components/routing/CustomerShellGate'
import { RequireAdmin } from '@/components/routing/RequireAdmin'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.customer.login} element={<LoginPage />} />
        <Route path={ROUTES.customer.register} element={<RegisterPage />} />
        {/* Storefront: see `CUSTOMER_SEGMENTS` for child path names */}
        <Route
          path={ROUTES.customer.home}
          element={
            <CustomerShellGate>
              <CustomerLayout />
            </CustomerShellGate>
          }
        >
          <Route index element={<HomePage />} />
          <Route path={CUSTOMER_SEGMENTS.cart} element={<CartPage />} />
          <Route path={CUSTOMER_SEGMENTS.checkout} element={<CheckoutPage />} />
          <Route path={CUSTOMER_SEGMENTS.order} element={<OrderTrackingPage />} />
        </Route>

        {/* Admin: JWT + `admin` role only (see `RequireAdmin`) */}
        <Route
          path={ROUTES.admin.root}
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route
            index
            element={<Navigate to={ADMIN_SEGMENTS.dashboard} replace />}
          />
          <Route path={ADMIN_SEGMENTS.dashboard} element={<DashboardPage />} />
          <Route path={ADMIN_SEGMENTS.orders} element={<OrdersPage />} />
          <Route path={ADMIN_SEGMENTS.products} element={<ProductsPage />} />
          <Route path={ADMIN_SEGMENTS.productsNew} element={<AddProductPage />} />
          <Route path={ADMIN_SEGMENTS.categories} element={<CategoriesPage />} />
          <Route path={ADMIN_SEGMENTS.inventory} element={<InventoryPage />} />
          <Route path={ADMIN_SEGMENTS.delivery} element={<DeliveryPage />} />
          <Route path={ADMIN_SEGMENTS.suppliers} element={<SuppliersPage />} />
          <Route path={ADMIN_SEGMENTS.analytics} element={<AnalyticsPage />} />
          <Route path={ADMIN_SEGMENTS.profile} element={<AdminProfilePage />} />
          <Route path={ADMIN_SEGMENTS.settings} element={<AdminSettingsPage />} />
          <Route path={ADMIN_SEGMENTS.changePassword} element={<AdminChangePasswordPage />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.customer.home} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
