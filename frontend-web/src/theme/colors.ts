/**
 * FreshLink semantic colors for use in **TypeScript** (charts, inline styles, future RN).
 *
 * Tailwind utilities (`bg-brand`, `text-customer-primary`) are defined in `src/index.css` `@theme`.
 * When you change a hex value, update both this file and `@theme` so JS and CSS stay aligned.
 */
export const colors = {
  brand: {
    DEFAULT: '#22C55E',
    dark: '#16A34A',
    50: '#F0FDF4',
    100: '#DCFCE7',
    600: '#16A34A',
  },
  customer: {
    /** Landing / marketing accent */
    primary: '#00B050',
    heroBg: '#F0FFF4',
  },
  text: {
    main: '#111827',
    muted: '#6B7280',
    subtle: '#9CA3AF',
  },
  surface: {
    page: '#F9FAFB',
    card: '#FFFFFF',
    border: '#E5E7EB',
  },
  status: {
    success: '#22C55E',
    warning: '#EA580C',
    danger: '#DC2626',
    info: '#2563EB',
  },
  discount: '#FF4D4D',
} as const

export type Colors = typeof colors
