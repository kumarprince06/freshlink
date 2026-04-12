/**
 * Client-side shopping cart (Zustand).
 *
 * Responsibilities:
 * - Hold line items `{ productId, name, unit price, qty, image }`.
 * - `addItem` merges quantities if the same `productId` is added again.
 * - `setQty` removes the line when qty drops to 0 (same as delete).
 * - Derived selectors `itemCount` and `subtotal` keep navbar badge + totals in sync.
 *
 * Persistence: not persisted (resets on refresh). Add `zustand/middleware` `persist`
 * if you need localStorage — watch for PII and stale prices vs server.
 */
import { create } from 'zustand'

export interface CartLine {
  productId: string
  name: string
  price: number
  qty: number
  image: string
}

interface CartState {
  items: CartLine[]
  addItem: (payload: {
    productId: string
    name: string
    price: number
    image: string
    qty?: number
  }) => void
  removeItem: (productId: string) => void
  setQty: (productId: string, qty: number) => void
  clear: () => void
  itemCount: () => number
  subtotal: () => number
}

/** Initial demo lines so cart/checkout flows show data without clicking “Add”. */
/** Demo cart lines — prices in INR, aligned with `public/mock/catalog.json`. */
const initialItems: CartLine[] = [
  {
    productId: 'c1',
    name: 'Fresh Broccoli',
    price: 329,
    qty: 2,
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=200&q=80',
  },
  {
    productId: 'c2',
    name: 'Organic Oranges',
    price: 499,
    qty: 1,
    image:
      'https://images.unsplash.com/photo-1547514701-42782101795e?w=200&q=80',
  },
  {
    productId: 'c3',
    name: 'Fresh Salmon',
    price: 1499,
    qty: 1,
    image:
      'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=200&q=80',
  },
]

export const useCartStore = create<CartState>((set, get) => ({
  items: initialItems,
  addItem: ({ productId, name, price, image, qty = 1 }) =>
    set((s) => {
      const existing = s.items.find((i) => i.productId === productId)
      if (existing) {
        return {
          items: s.items.map((i) =>
            i.productId === productId ? { ...i, qty: i.qty + qty } : i,
          ),
        }
      }
      return {
        items: [...s.items, { productId, name, price, image, qty }],
      }
    }),
  removeItem: (productId) =>
    set((s) => ({
      items: s.items.filter((i) => i.productId !== productId),
    })),
  setQty: (productId, qty) =>
    set((s) => ({
      items:
        qty <= 0
          ? s.items.filter((i) => i.productId !== productId)
          : s.items.map((i) =>
              i.productId === productId ? { ...i, qty } : i,
            ),
    })),
  clear: () => set({ items: [] }),
  itemCount: () => get().items.reduce((n, i) => n + i.qty, 0),
  subtotal: () =>
    get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
}))
