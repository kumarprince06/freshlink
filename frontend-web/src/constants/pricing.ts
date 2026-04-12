/**
 * Business rules for checkout UI (cart summary, checkout, sticky bar), in **INR**.
 * Adjust when you integrate real delivery pricing from the API.
 */
export const DELIVERY_FEE_INR = 49

/** Subtotal at or above this (INR) unlocks “free delivery” messaging in the cart promo. */
export const FREE_DELIVERY_MIN_SUBTOTAL_INR = 499

/**
 * Used by `StickyCartBar` for the “amount away from free delivery” hint.
 * Kept in sync with {@link FREE_DELIVERY_MIN_SUBTOTAL_INR} unless UX needs a different threshold.
 */
export const STICKY_BAR_FREE_DELIVERY_THRESHOLD_INR = FREE_DELIVERY_MIN_SUBTOTAL_INR
