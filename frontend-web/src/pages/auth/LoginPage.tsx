import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { login } from '@/api/auth'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { ROUTES } from '@/constants'
import { useApi } from '@/hooks/useApi'
import { defaultHomeForUser, postLoginDestination } from '@/lib/roles'
import { useUserStore } from '@/stores/userStore'

export function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const profile = useUserStore((s) => s.profile)
  const setSession = useUserStore((s) => s.setSession)

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ??
    ROUTES.customer.home

  const { execute: signIn, isLoading } = useApi(login, {
    successToast: 'Signed in successfully.',
    onSuccess: (data) => {
      setSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user,
        accessExpiresInMs: data.expiresInMs,
        refreshExpiresInMs: data.refreshExpiresInMs,
      })
      navigate(postLoginDestination(from, data.user), { replace: true })
    },
  })

  if (profile) {
    return <Navigate to={defaultHomeForUser(profile)} replace />
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await signIn({ identifier: identifier.trim(), password })
    } catch {
      /* error toast from useApi */
    }
  }

  return (
    <AuthLayout
      variant="login"
      title="Welcome back"
      subtitle="Sign in with your email or phone and password."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-identifier" className="block text-sm font-medium text-gray-700">
            Email or phone
          </label>
          <input
            id="login-identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none ring-customer-primary/20 transition placeholder:text-gray-400 focus:border-customer-primary focus:ring-2"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none ring-customer-primary/20 transition placeholder:text-gray-400 focus:border-customer-primary focus:ring-2"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-customer-primary py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Sign in
        </button>

        <p className="text-center text-sm text-gray-600">
          New to FreshLink?{' '}
          <Link
            to={ROUTES.customer.register}
            className="font-semibold text-customer-primary hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
