import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { changePassword } from '@/api/auth'
import { useApi } from '@/hooks/useApi'
import { isStrongPassword, PASSWORD_HINT } from '@/lib/passwordValidation'

export function AdminChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const { execute, isLoading } = useApi(changePassword, {
    successToast: 'Password changed successfully.',
    onSuccess: () => {
      setCurrentPassword('')
      setNewPassword('')
      setConfirm('')
    },
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLocalError(null)
    if (newPassword !== confirm) {
      setLocalError('New passwords do not match.')
      return
    }
    if (!isStrongPassword(newPassword)) {
      setLocalError(PASSWORD_HINT)
      return
    }
    try {
      await execute({ currentPassword, newPassword })
    } catch {
      /* toast from useApi */
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Change password</h1>
        <p className="mt-1 text-gray-500">
          Enter your current password, then choose a new one. Same rules as account registration.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        {localError && (
          <div
            role="alert"
            className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {localError}
          </div>
        )}

        <div>
          <label htmlFor="cp-current" className="block text-sm font-medium text-gray-700">
            Current password
          </label>
          <input
            id="cp-current"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-brand/20 focus:border-brand focus:ring-2"
          />
        </div>

        <div>
          <label htmlFor="cp-new" className="block text-sm font-medium text-gray-700">
            New password
          </label>
          <input
            id="cp-new"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-brand/20 focus:border-brand focus:ring-2"
          />
          <p className="mt-1 text-xs text-gray-500">{PASSWORD_HINT}</p>
        </div>

        <div>
          <label htmlFor="cp-confirm" className="block text-sm font-medium text-gray-700">
            Confirm new password
          </label>
          <input
            id="cp-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none ring-brand/20 focus:border-brand focus:ring-2"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark disabled:opacity-70"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Update password
        </button>
      </form>
    </div>
  )
}
