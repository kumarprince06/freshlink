/**
 * Catalog API payloads aligned with `products` / `product_variants` / `categories` tables
 * and `POST /api/v1/admin/products`, `GET /api/v1/categories`.
 */

/** Request body for `POST /api/v1/admin/products` — mirrors JPA {@code Product} + {@code ProductVariant}. */
export interface ProductVariantCreateBody {
  unit: string
  price: number
  discountPrice?: number | null
}

export interface ProductCreateBody {
  name: string
  /** Optional; backend derives from {@code name} when omitted or blank. */
  slug?: string | null
  categoryId?: number | null
  description?: string | null
  imageUrl?: string | null
  isActive: boolean
  variants: ProductVariantCreateBody[]
}

export interface ProductVariantDto {
  id: number
  unit: string
  price: number
  discountPrice: number | null
}

export interface ProductDto {
  id: number
  name: string
  slug: string
  categoryId: number | null
  categoryName: string | null
  description: string | null
  imageUrl: string | null
  isActive: boolean
  createdAt: string
  variants: ProductVariantDto[]
}

export interface CategoryDto {
  id: number
  name: string
}

/** `GET /api/v1/admin/products` — admin catalog table row. */
export interface AdminProductListItem {
  id: number
  name: string
  category: string
  minPrice: number
  stock: number
  status: string
  imageUrl: string
}
