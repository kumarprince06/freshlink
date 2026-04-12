/**
 * Indian Rupee formatting using `Intl` (`en-IN` locale → lakhs/crores-style grouping).
 * Use everywhere a price or money amount is shown so switching currency later is one-file change.
 */
const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** Formats a numeric amount as INR, e.g. `₹1,234.56` */
export function formatInr(amount: number): string {
  return INR.format(amount)
}
