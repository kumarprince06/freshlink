import { useEffect, useState } from 'react'
import { Mail, Phone, Shield, User } from 'lucide-react'
import { getCurrentUser } from '@/api/auth'
import type { AuthUser } from '@/types/auth'

export function AdminProfilePage() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    getCurrentUser()
      .then((data) => {
        if (!cancelled) setUser(data)
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load profile.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-gray-500">Loading profile…</div>
    )
  }

  if (error || !user) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800">
        {error ?? 'Profile unavailable.'}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="mt-1 text-gray-500">Your account details from the server.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
            <User className="h-4 w-4" aria-hidden />
            Name
          </div>
          <p className="mt-2 text-lg font-semibold text-gray-900">{user.name}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
            <Mail className="h-4 w-4" aria-hidden />
            Email
          </div>
          <p className="mt-2 text-lg font-semibold text-gray-900">{user.email}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
            <Phone className="h-4 w-4" aria-hidden />
            Phone
          </div>
          <p className="mt-2 text-lg font-semibold text-gray-900">{user.phone}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
            <Shield className="h-4 w-4" aria-hidden />
            Status
          </div>
          <p className="mt-2 text-lg font-semibold text-gray-900">{user.status}</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-medium text-gray-500">Roles</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {user.roles.map((r) => (
            <li
              key={r}
              className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-dark"
            >
              {r}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
