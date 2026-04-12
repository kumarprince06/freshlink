/**
 * Storefront landing: hero, category tiles, “Fresh Today” product grid, footer.
 *
 * Data: `fetchCatalog()` → `CatalogPayload` from `/mock/catalog.json`.
 * Loading state is minimal (empty catalog) until JSON resolves; swap for skeletons if needed.
 * Footer “Admin panel” is shown to guests and staff with the `admin` role; signed-in customers only (no admin role) do not see it.
 */
import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchCatalog } from '@/api/mock'
import { ROUTES } from '@/constants'
import { hasAdminRole } from '@/lib/roles'
import { useUserStore } from '@/stores/userStore'
import type { CatalogPayload } from '@/types/api'
import { CategoryCard } from '@/components/customer/CategoryCard'
import { ProductCard } from '@/components/customer/ProductCard'

const heroImage =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&q=80'

export function HomePage() {
  const profile = useUserStore((s) => s.profile)
  const [catalog, setCatalog] = useState<CatalogPayload | null>(null)

  useEffect(() => {
    fetchCatalog().then(setCatalog).catch(console.error)
  }, [])

  return (
    <div>
      {/* Hero: value prop + CTA scrolls to #fresh-today */}
      <section className="border-b border-gray-100 bg-gradient-to-b from-customer-hero to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 lg:grid-cols-2 lg:px-6 lg:py-16">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
              Fresh food delivered in hours
            </h1>
            <p className="mt-4 text-lg text-gray-600">
              Premium quality groceries from local farms and suppliers, delivered
              to your doorstep.
            </p>
            <Link
              to="#fresh-today"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-customer-primary px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95"
            >
              Shop Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="overflow-hidden rounded-2xl shadow-lg">
            <img
              src={heroImage}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {catalog && (
        <>
          <section className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
            <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {catalog.categories.map((c) => (
                <CategoryCard key={c.id} category={c} />
              ))}
            </div>
          </section>

          <section
            id="fresh-today"
            className="mx-auto max-w-7xl px-4 py-12 lg:px-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Fresh Today</h2>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-sm font-semibold text-customer-primary hover:underline"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {catalog.products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </>
      )}

      {!catalog && (
        <div className="flex h-48 items-center justify-center text-gray-500">
          Loading…
        </div>
      )}

      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 lg:px-6">
          <p className="text-sm text-gray-500">© {new Date().getFullYear()} FreshLink</p>
          {!(profile && !hasAdminRole(profile.roles)) && (
            <Link
              to={ROUTES.admin.dashboard}
              className="text-sm text-gray-500 hover:text-brand"
            >
              Admin panel
            </Link>
          )}
        </div>
      </footer>
    </div>
  )
}
