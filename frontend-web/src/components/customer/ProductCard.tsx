/**
 * Product tile for the “Fresh Today” grid on the home page.
 *
 * Receives one `CatalogPayload['products'][number]` row from `fetchCatalog`.
 * “Add” dispatches into `useCartStore` with static product metadata (price must match
 * catalog when moving to a real API — consider server-validated prices at checkout).
 */
import { formatInr } from '@/lib/formatCurrency'
import { useCartStore } from '@/stores/cartStore'
import type { CatalogPayload } from '@/types/api'

type Product = CatalogPayload['products'][number]

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md">
      {/* Image + overlay badges (discount %, marketing tag) */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.image}
          alt=""
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        />
        {product.discountPercent != null && (
          <span className="absolute left-3 top-3 rounded-full bg-discount px-2 py-0.5 text-xs font-semibold text-white">
            {product.discountPercent}% OFF
          </span>
        )}
        {product.badge && (
          <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2 py-0.5 text-xs font-medium text-gray-800 shadow-sm">
            {product.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-gray-900">{product.name}</h3>
        <div className="mt-auto flex items-end justify-between pt-3">
          <span className="text-lg font-bold text-customer-primary">
            {formatInr(product.price)}
          </span>
          <button
            type="button"
            onClick={() =>
              addItem({
                productId: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
              })
            }
            className="rounded-lg bg-customer-primary px-4 py-1.5 text-sm font-semibold text-white hover:opacity-95"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  )
}
