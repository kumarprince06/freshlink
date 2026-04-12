import axios from 'axios'
import { apiClient } from '@/api/client'
import type { ApiEnvelope } from '@/types/auth'
import type { CategoryDto } from '@/types/product'

const ADMIN_CATEGORIES = '/api/v1/admin/categories'

export async function createCategory(name: string): Promise<CategoryDto> {
  const { data } = await apiClient.post<ApiEnvelope<CategoryDto>>(ADMIN_CATEGORIES, { name })
  if (!data.success || !data.data) throw new Error(data.message ?? 'Could not create category.')
  return data.data
}

export async function updateCategory(id: number, name: string): Promise<CategoryDto> {
  const { data } = await apiClient.put<ApiEnvelope<CategoryDto>>(`${ADMIN_CATEGORIES}/${id}`, {
    name,
  })
  if (!data.success || !data.data) throw new Error(data.message ?? 'Could not update category.')
  return data.data
}

export async function deleteCategory(id: number): Promise<void> {
  try {
    await apiClient.delete(`${ADMIN_CATEGORIES}/${id}`)
  } catch (e) {
    if (axios.isAxiosError(e) && e.response?.data && typeof e.response.data === 'object') {
      const msg = (e.response.data as { message?: string }).message
      if (msg) throw new Error(msg)
    }
    throw e instanceof Error ? e : new Error('Could not delete category.')
  }
}
