/// <reference types="vite/client" />

/**
 * Vite-injected env vars (must be prefixed with `VITE_` to be exposed to the client).
 * Declare keys here for TypeScript; set values in `.env` / `.env.local`.
 */
interface ImportMetaEnv {
  /** Optional API origin; empty uses same-origin requests (fine for `public/mock`). */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
