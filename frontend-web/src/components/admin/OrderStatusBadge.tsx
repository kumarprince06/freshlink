/**
 * Pill badge for order workflow states (admin tables + dashboard).
 *
 * Maps each `OrderStatus` from the API types to Tailwind background/text colors.
 * When adding a new status, extend `OrderStatus` in `types/api.ts` and add a style here.
 */
import type { OrderStatus } from '@/types/api'

const styles: Record<OrderStatus, string> = {
  Delivered: 'bg-green-100 text-green-800',
  'In Transit': 'bg-blue-100 text-blue-800',
  Processing: 'bg-orange-100 text-orange-800',
  Cancelled: 'bg-red-100 text-red-800',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  )
}
