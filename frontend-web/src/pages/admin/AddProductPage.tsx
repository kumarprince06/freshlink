/**
 * Admin form to create a catalog product: fields map 1:1 to `products` + `product_variants`
 * (`POST /api/v1/admin/products`). Categories load from `GET /api/v1/categories`.
 */
import { useEffect, useState } from 'react'
import { ArrowLeft, Loader2, Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { createProduct, fetchCategories, uploadProductImage } from '@/api/products'
import { ROUTES } from '@/constants'
import { slugFromName } from '@/lib/slug'
import type { CategoryDto, ProductCreateBody, ProductVariantCreateBody } from '@/types/product'

function emptyVariant(): ProductVariantCreateBody {
  return { unit: '', price: 0, discountPrice: null }
}

export function AddProductPage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [loadingCats, setLoadingCats] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugManual, setSlugManual] = useState(false)
  const [categoryId, setCategoryId] = useState<string>('')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [isActive, setIsActive] = useState(true)
  const [variants, setVariants] = useState<ProductVariantCreateBody[]>([emptyVariant()])

  useEffect(() => {
    let cancelled = false
    setLoadingCats(true)
    fetchCategories()
      .then((rows) => {
        if (!cancelled) setCategories(rows)
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load categories.')
      })
      .finally(() => {
        if (!cancelled) setLoadingCats(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl)
    }
  }, [imagePreviewUrl])

  useEffect(() => {
    if (!slugManual && name.trim()) {
      setSlug(slugFromName(name))
    }
  }, [name, slugManual])

  function setVariant(i: number, patch: Partial<ProductVariantCreateBody>) {
    setVariants((prev) => {
      const next = [...prev]
      next[i] = { ...next[i], ...patch }
      return next
    })
  }

  function addVariant() {
    setVariants((prev) => [...prev, emptyVariant()])
  }

  function removeVariant(i: number) {
    setVariants((prev) => (prev.length <= 1 ? prev : prev.filter((_, j) => j !== i)))
  }

  function onImagePick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null
    e.target.value = ''
    setImagePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    setImageFile(f)
    if (f) {
      setImagePreviewUrl(URL.createObjectURL(f))
    }
  }

  function clearProductImage() {
    setImageFile(null)
    setImagePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Product name is required.')
      return
    }

    const variantBodies: ProductVariantCreateBody[] = []
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i]
      const unit = v.unit.trim()
      if (!unit) {
        setError(`Variant ${i + 1}: unit is required.`)
        return
      }
      if (Number.isNaN(v.price) || v.price < 0) {
        setError(`Variant ${i + 1}: price must be a non-negative number.`)
        return
      }
      const disc = v.discountPrice
      if (disc != null && disc < 0) {
        setError(`Variant ${i + 1}: discount price cannot be negative.`)
        return
      }
      const discountNum = disc == null ? null : disc
      variantBodies.push({
        unit,
        price: typeof v.price === 'number' ? v.price : Number(v.price),
        discountPrice: discountNum,
      })
    }

    setSubmitting(true)
    try {
      let imageUrl: string | null = null
      if (imageFile) {
        imageUrl = await uploadProductImage(imageFile)
      }

      const body: ProductCreateBody = {
        name: name.trim(),
        slug: slug.trim() || null,
        categoryId: categoryId === '' ? null : Number(categoryId),
        description: description.trim() || null,
        imageUrl,
        isActive,
        variants: variantBodies,
      }

      await createProduct(body)
      navigate(ROUTES.admin.products)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not save product.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={ROUTES.admin.products}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to products
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Add product</h1>
        <p className="mt-1 text-gray-500">
          Create a product and one or more sellable variants (unit, price, optional discount). Matches
          database fields: name, slug, category, description, image file (stored path in `image_url`),
          active flag, and variant rows.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Product details</h2>
          <p className="mt-1 text-sm text-gray-500">Maps to the `products` table.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2"
                placeholder="e.g. Organic Tomatoes"
              />
            </div>
            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700">
                Slug
              </label>
              <input
                id="slug"
                value={slug}
                onChange={(e) => {
                  setSlugManual(true)
                  setSlug(e.target.value)
                }}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2"
                placeholder="auto from name if empty"
              />
              <p className="mt-1 text-xs text-gray-500">Leave blank to generate from the name on the server.</p>
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                Category
              </label>
              <select
                id="category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={loadingCats}
                className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2 disabled:opacity-50"
              >
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none ring-brand/30 focus:ring-2"
                placeholder="Short description stored as text"
              />
            </div>
            <div className="sm:col-span-2">
              <span className="block text-sm font-medium text-gray-700">Product image</span>
              <p className="mt-0.5 text-xs text-gray-500">
                JPEG, PNG, GIF, or WebP (max 5 MB). Uploaded to the server; we save the public path in
                `image_url`.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">
                  Choose file
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="sr-only"
                    onChange={onImagePick}
                  />
                </label>
                {imageFile && (
                  <button
                    type="button"
                    onClick={clearProductImage}
                    className="text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                )}
              </div>
              {imagePreviewUrl && (
                <div className="mt-4">
                  <img
                    src={imagePreviewUrl}
                    alt=""
                    className="h-40 max-w-full rounded-lg border border-gray-200 object-cover"
                  />
                  <p className="mt-1 text-xs text-gray-400">Preview — path is stored on save.</p>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <input
                id="isActive"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                Active (listed when true; maps to `is_active`)
              </label>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Variants</h2>
              <p className="mt-1 text-sm text-gray-500">
                Each row is a `product_variants` record: unit (e.g. kg, pack), price, optional discount
                price.
              </p>
            </div>
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
            >
              <Plus className="h-4 w-4" />
              Add variant
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {variants.map((v, i) => (
              <div
                key={i}
                className="grid gap-3 rounded-xl border border-gray-100 bg-gray-50/50 p-4 sm:grid-cols-[1fr_1fr_1fr_auto]"
              >
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                    Unit <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={v.unit}
                    onChange={(e) => setVariant(i, { unit: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none ring-brand/30 focus:ring-2"
                    placeholder="1 kg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                    Price (INR) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={Number.isFinite(v.price) ? v.price : ''}
                    onChange={(e) => {
                      const raw = e.target.value
                      setVariant(i, { price: raw === '' ? Number.NaN : Number(raw) })
                    }}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none ring-brand/30 focus:ring-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wide text-gray-500">
                    Discount price
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={v.discountPrice ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value
                      setVariant(i, {
                        discountPrice: raw === '' ? null : Number(raw),
                      })
                    }}
                    className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none ring-brand/30 focus:ring-2"
                    placeholder="Optional"
                  />
                </div>
                <div className="flex items-end justify-end">
                  <button
                    type="button"
                    onClick={() => removeVariant(i)}
                    disabled={variants.length <= 1}
                    className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Remove variant"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link
            to={ROUTES.admin.products}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || loadingCats}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-dark disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Saving…
              </>
            ) : (
              'Save product'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
