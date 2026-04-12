import { apiClient, getApiBaseUrl } from '@/api/client'
import type { ApiEnvelope } from '@/types/auth'
import { getAccessToken } from '@/stores/authStorage'
import type {
  AdminProductListItem,
  CategoryDto,
  ProductCreateBody,
  ProductDto,
} from '@/types/product'

const CATEGORIES = '/api/v1/categories'
const ADMIN_PRODUCTS = '/api/v1/admin/products'
const ADMIN_UPLOAD_IMAGE = '/api/v1/admin/uploads/product-image'

export async function fetchAdminProducts(): Promise<AdminProductListItem[]> {
  const { data } = await apiClient.get<ApiEnvelope<AdminProductListItem[]>>(ADMIN_PRODUCTS)
  if (!data.success || !data.data) throw new Error(data.message ?? 'Could not load products.')
  return data.data
}

export async function fetchCategories(): Promise<CategoryDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<CategoryDto[]>>(CATEGORIES)
  if (!data.success || !data.data) throw new Error(data.message ?? 'Could not load categories.')
  return data.data
}

export async function createProduct(body: ProductCreateBody): Promise<ProductDto> {
  const { data } = await apiClient.post<ApiEnvelope<ProductDto>>(ADMIN_PRODUCTS, body)
  if (!data.success || !data.data) throw new Error(data.message ?? 'Could not create product.')
  return data.data
}

/** Multipart upload; returns public path e.g. `/uploads/products/uuid.jpg` for `image_url`. */
export async function uploadProductImage(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const base = getApiBaseUrl()
  const token = getAccessToken()
  const res = await fetch(`${base}${ADMIN_UPLOAD_IMAGE}`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  })
  const json = (await res.json()) as ApiEnvelope<{ path: string }>
  if (!res.ok || !json.success || !json.data?.path) {
    throw new Error(json.message ?? 'Could not upload image.')
  }
  return json.data.path
}
