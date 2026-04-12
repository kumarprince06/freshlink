import { useCallback, useRef, useState } from 'react'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/lib/apiError'

export interface UseApiConfig<TResult> {
  /** Called after a successful response, before optional success toast */
  onSuccess?: (data: TResult) => void
  /** Called after a failed request (message is user-facing) */
  onError?: (message: string) => void
  /** Toast on success; `false` to disable */
  successToast?: string | ((data: TResult) => string) | false
  /** Toast on error (default: true) */
  errorToast?: boolean
}

/**
 * Wraps an async API function (typically axios-backed) with loading state and optional Sonner toasts.
 * Reuse across pages for consistent error handling.
 */
export function useApi<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  config?: UseApiConfig<TResult>,
) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const configRef = useRef(config)
  configRef.current = config

  const execute = useCallback(
    async (...args: TArgs) => {
      setError(null)
      setIsLoading(true)
      const c = configRef.current
      try {
        const result = await fn(...args)
        c?.onSuccess?.(result)
        const st = c?.successToast
        if (st !== false && st !== undefined) {
          const msg = typeof st === 'function' ? st(result) : st
          toast.success(msg)
        }
        return result
      } catch (e) {
        const msg = getApiErrorMessage(e)
        setError(msg)
        c?.onError?.(msg)
        if (c?.errorToast !== false) {
          toast.error(msg)
        }
        throw e
      } finally {
        setIsLoading(false)
      }
    },
    [fn],
  )

  const reset = useCallback(() => {
    setError(null)
  }, [])

  return { execute, isLoading, error, reset }
}
