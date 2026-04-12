import { apiClient } from '@/api/client'
import type {
  ApiEnvelope,
  AuthUser,
  ChangePasswordBody,
  LoginBody,
  RegisterBody,
  TokenPayload,
  VerifyRegistrationBody,
} from '@/types/auth'

const AUTH = '/api/v1/auth'

export async function register(body: RegisterBody): Promise<void> {
  const { data } = await apiClient.post<ApiEnvelope<null>>(`${AUTH}/register`, body)
  if (!data.success) throw new Error(data.message ?? 'Registration failed.')
}

export async function verifyRegistration(body: VerifyRegistrationBody): Promise<void> {
  const { data } = await apiClient.post<ApiEnvelope<null>>(
    `${AUTH}/verify-registration`,
    body,
  )
  if (!data.success) throw new Error(data.message ?? 'Verification failed.')
}

export async function login(body: LoginBody): Promise<TokenPayload> {
  const { data } = await apiClient.post<ApiEnvelope<TokenPayload>>(`${AUTH}/login`, body)
  if (!data.success || !data.data) throw new Error(data.message ?? 'Login failed.')
  return data.data
}

export async function getCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get<ApiEnvelope<AuthUser>>(`${AUTH}/me`)
  if (!data.success || !data.data) throw new Error(data.message ?? 'Failed to load profile.')
  return data.data
}

export async function changePassword(body: ChangePasswordBody): Promise<void> {
  const { data } = await apiClient.post<ApiEnvelope<null>>(`${AUTH}/change-password`, body)
  if (!data.success) throw new Error(data.message ?? 'Could not change password.')
}
