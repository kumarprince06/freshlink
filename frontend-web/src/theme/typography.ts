/**
 * Typography tokens — Inter is loaded globally via `index.html` Google Fonts link.
 * Prefer Tailwind classes (`text-sm`, `font-semibold`) in components; use this object when
 * passing `fontFamily` to canvas/SVG libs or inline styles.
 */
export const typography = {
  fontFamily: {
    sans: '"Inter", ui-sans-serif, system-ui, sans-serif',
  },
  fontWeight: {
    normal: 400 as const,
    medium: 500 as const,
    semibold: 600 as const,
    bold: 700 as const,
  },
} as const
