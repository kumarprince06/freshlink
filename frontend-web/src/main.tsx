/**
 * Browser entry: mounts the React tree and loads global styles once (`index.css`).
 *
 * `StrictMode` runs extra checks in development (double-invoking some lifecycles)
 * to surface side effects; it has no effect in production builds.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <>
      <App />
      <Toaster
        position="top-center"
        richColors
        closeButton
        toastOptions={{
          classNames: {
            toast: 'font-sans',
          },
        }}
      />
    </>
  </StrictMode>,
)
