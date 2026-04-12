import axios from 'axios'
import type { ApiEnvelope } from '@/types/auth'

/**
 * Extracts a user-facing message from axios errors or API envelopes.
 */
export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiEnvelope<unknown> | undefined
    if (data?.message) return data.message
    if (typeof error.message === 'string' && error.message !== 'Request failed with status code') {
      return error.message
    }
    return fallback
  }
  if (error instanceof Error) return error.message
  return fallback
}
