import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Leaf } from 'lucide-react'
import { ROUTES } from '@/constants'

/** Hero art + copy: login vs registration (including email verification) use distinct imagery. */
const AUTH_PANEL = {
  login: {
    image:
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&q=80',
    headline: "Farm-fresh groceries, delivered while they're still crisp.",
    subline:
      'Join thousands of households who trust FreshLink for quality produce and reliable delivery.',
  },
  register: {
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80',
    headline: 'Your kitchen deserves produce picked at peak ripeness.',
    subline:
      'Create an account to track orders, save preferences, and get member-only deals.',
  },
} as const

export type AuthLayoutVariant = keyof typeof AUTH_PANEL

interface AuthLayoutProps {
  title: string
  subtitle?: string
  /** `register` shows a dedicated hero image and copy for signup + OTP verification (large screens). */
  variant?: AuthLayoutVariant
  children: ReactNode
}

export function AuthLayout({
  title,
  subtitle,
  variant = 'login',
  children,
}: AuthLayoutProps) {
  const panel = AUTH_PANEL[variant]

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-gray-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row lg:items-stretch">
        <aside className="relative hidden overflow-hidden lg:flex lg:w-[46%] lg:flex-col lg:justify-between">
          <img
            src={panel.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
          <div className="relative z-10 flex flex-1 flex-col justify-between p-10 text-white">
            <Link
              to={ROUTES.customer.home}
              className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                <Leaf className="h-5 w-5" aria-hidden />
              </span>
              FreshLink
            </Link>
            <div>
              <p className="max-w-sm text-2xl font-semibold leading-snug">
                {panel.headline}
              </p>
              <p className="mt-3 text-sm text-white/85">{panel.subline}</p>
            </div>
          </div>
        </aside>

        <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <Link
                to={ROUTES.customer.home}
                className="inline-flex items-center gap-2 text-lg font-semibold text-customer-primary"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-customer-primary">
                  <Leaf className="h-4 w-4" aria-hidden />
                </span>
                FreshLink
              </Link>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-xl shadow-gray-200/40">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
              {subtitle && (
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{subtitle}</p>
              )}
              <div className="mt-8">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
