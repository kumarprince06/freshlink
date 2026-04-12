/**
 * Mirrors backend `StrongPasswordValidator`: upper, lower, digit, symbol, length 6–128.
 */
const STRONG_PASSWORD =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,128}$/

export function isStrongPassword(value: string): boolean {
  return STRONG_PASSWORD.test(value)
}

export const PASSWORD_HINT =
  'Use 6–10 characters with one uppercase letter, one lowercase letter, one digit, and one symbol.'
