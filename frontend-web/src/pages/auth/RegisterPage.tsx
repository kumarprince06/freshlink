import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { register, verifyRegistration } from '@/api/auth'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { ROUTES } from '@/constants'
import { useApi } from '@/hooks/useApi'
import { defaultHomeForUser } from '@/lib/roles'
import { isStrongPassword, PASSWORD_HINT } from '@/lib/passwordValidation'
import { useUserStore } from '@/stores/userStore'

type Step = 'details' | 'verify'

export function RegisterPage() {
  const navigate = useNavigate()
  const profile = useUserStore((s) => s.profile)

  const [step, setStep] = useState<Step>('details')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [otp, setOtp] = useState('')

  const [localError, setLocalError] = useState<string | null>(null)

  const { execute: submitRegister, isLoading: loadingRegister } = useApi(register, {
    successToast: 'Check your email for the verification code.',
    onSuccess: () => setStep('verify'),
  })

  const { execute: submitVerify, isLoading: loadingVerify } = useApi(verifyRegistration, {
    successToast: 'Email verified. You can sign in now.',
    onSuccess: () => navigate(ROUTES.customer.login, { replace: true }),
  })

  if (profile) {
    return <Navigate to={defaultHomeForUser(profile)} replace />
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLocalError(null)

    if (password !== confirm) {
      setLocalError('Passwords do not match.')
      return
    }
    if (!isStrongPassword(password)) {
      setLocalError(PASSWORD_HINT)
      return
    }

    try {
      await submitRegister({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      })
    } catch {
      /* API error toast from useApi */
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    setLocalError(null)
    if (otp.length !== 6) {
      setLocalError('Enter the 6-digit code from your email.')
      return
    }
    try {
      await submitVerify({ email: email.trim(), otp })
    } catch {
      /* API error toast from useApi */
    }
  }

  if (step === 'verify') {
    return (
      <AuthLayout
        variant="register"
        title="Verify your email"
        subtitle={`We sent a 6-digit code to ${email.trim()}. Enter it below to activate your account.`}
      >
        <form onSubmit={handleVerify} className="space-y-5">
          {localError && (
            <div
              role="alert"
              className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {localError}
            </div>
          )}

          <div>
            <label htmlFor="reg-otp" className="block text-sm font-medium text-gray-700">
              Verification code
            </label>
            <input
              id="reg-otp"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.35em] outline-none ring-customer-primary/20 focus:border-customer-primary focus:ring-2"
              placeholder="••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loadingVerify}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-customer-primary py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loadingVerify && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            Verify & continue
          </button>

          <p className="text-center text-sm text-gray-600">
            Wrong email?{' '}
            <button
              type="button"
              className="font-semibold text-customer-primary hover:underline"
              onClick={() => {
                setStep('details')
                setOtp('')
                setLocalError(null)
              }}
            >
              Go back
            </button>
          </p>

          <p className="text-center text-sm text-gray-600">
            Already verified?{' '}
            <Link
              to={ROUTES.customer.login}
              className="font-semibold text-customer-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      variant="register"
      title="Create your account"
      subtitle="Get groceries delivered fast. We’ll email you a code to confirm your address."
    >
      <form onSubmit={handleRegister} className="space-y-5">
        {localError && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {localError}
          </div>
        )}

        <div>
          <label htmlFor="reg-name" className="block text-sm font-medium text-gray-700">
            Full name
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none ring-customer-primary/20 focus:border-customer-primary focus:ring-2"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none ring-customer-primary/20 focus:border-customer-primary focus:ring-2"
          />
        </div>

        <div>
          <label htmlFor="reg-phone" className="block text-sm font-medium text-gray-700">
            Phone
          </label>
          <input
            id="reg-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            minLength={10}
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none ring-customer-primary/20 focus:border-customer-primary focus:ring-2"
            placeholder="10–20 digits"
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="reg-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none ring-customer-primary/20 focus:border-customer-primary focus:ring-2"
          />
          <p className="mt-1 text-xs text-gray-500">{PASSWORD_HINT}</p>
        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-sm font-medium text-gray-700">
            Confirm password
          </label>
          <input
            id="reg-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none ring-customer-primary/20 focus:border-customer-primary focus:ring-2"
          />
        </div>

        <button
          type="submit"
          disabled={loadingRegister}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-customer-primary py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loadingRegister && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Continue
        </button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link
            to={ROUTES.customer.login}
            className="font-semibold text-customer-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
