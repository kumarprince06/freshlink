/**
 * HTTP client for backend calls. `baseURL` must be the API origin (e.g. `http://localhost:8080`),
 * so requests go to `http://localhost:8080/api/v1/...`, not the Vite dev server.
 *
 * - **Development:** `.env.development` sets `VITE_API_BASE_URL=http://localhost:8080`. Restart Vite after edits.
 * - **Production:** set `VITE_API_BASE_URL` at build time, or leave unset to use same-origin `/api` if the SPA and API share a host.
 */
import axios from 'axios'
import { getAccessToken } from '@/stores/authStorage'

/** API origin (no trailing slash), for building asset URLs e.g. `/uploads/...`. */
export function getApiBaseUrl(): string {
  return resolveBaseUrl()
}

function resolveBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL
  if (typeof fromEnv === 'string' && fromEnv.trim() !== '') {
    return fromEnv.trim().replace(/\/$/, '')
  }
  if (import.meta.env.DEV) {
    return 'http://localhost:8080'
  }
  return ''
}

export const apiClient = axios.create({
  baseURL: resolveBaseUrl(),
  timeout: 15000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  if (typeof window === 'undefined') return config
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
