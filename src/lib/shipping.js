// Shipping cost: free from FREE_SHIPPING_FROM_CENTS, below that by number of items from the
// shipping_rates table (Documentation/databases/03_shipping_rates.sql). Shared by the order
// page (live total) and netlify/functions/submit-order.js (the total that is saved), so both
// always agree.

export const DELIVERY = { PICKUP: 'pickup', SHIP: 'ship' };

/** Orders with a subtotal of at least this much ship for free (€ 100). */
export const FREE_SHIPPING_FROM_CENTS = 10000;

/**
 * rates: [{ min_bottles, max_bottles (null = no upper limit), price_cents }]
 * bottles: items in the order (a gift box counts as one).
 * Returns the cost in cents, or null when the order is below the free-shipping amount and
 * no tier covers this many items (then shipping isn't possible for this order).
 */
export function shippingCents(rates, bottles, delivery, subtotalCents) {
  if (delivery === DELIVERY.PICKUP) return 0;
  if (!Number.isSafeInteger(bottles) || bottles <= 0) return null;
  if (Number.isSafeInteger(subtotalCents) && subtotalCents >= FREE_SHIPPING_FROM_CENTS) return 0;
  const tier = (rates || []).find(
    (r) => bottles >= r.min_bottles && (r.max_bottles == null || bottles <= r.max_bottles)
  );
  return tier ? tier.price_cents : null;
}

/** "1–2 flessen", "7+ flessen" for the tier list on the order page. */
export function tierLabel(rate) {
  if (rate.max_bottles == null) return `${rate.min_bottles}+ flessen`;
  if (rate.min_bottles === rate.max_bottles) {
    return `${rate.min_bottles} ${rate.min_bottles === 1 ? 'fles' : 'flessen'}`;
  }
  return `${rate.min_bottles}–${rate.max_bottles} flessen`;
}
