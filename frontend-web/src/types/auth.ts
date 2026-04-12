/**
 * Auth API payloads aligned with `POST /api/v1/auth/*` in the backend.
 */
export interface RegisterBody {
  name: string
  email: string
  phone: string
  password: string
}

export interface VerifyRegistrationBody {
  email: string
  otp: string
}

export interface LoginBody {
  identifier: string
  password: string
}

export interface ChangePasswordBody {
  currentPassword: string
  newPassword: string
}

export interface AuthUser {
  id: number
  name: string
  email: string
  phone: string
  status: string
  roles: string[]
}

export interface TokenPayload {
  accessToken: string
  tokenType: string
  expiresInMs: number
  refreshToken: string
  refreshExpiresInMs: number
  user: AuthUser
}

export interface ApiEnvelope<T> {
  success: boolean
  data: T | null
  message: string | null
}
