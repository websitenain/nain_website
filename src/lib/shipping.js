// Shipping cost by number of bottles, from the shipping_rates table
// (Documentation/databases/03_shipping_rates.sql). Shared by the order page (live total)
// and netlify/functions/submit-order.js (the total that is saved), so both always agree.

export const DELIVERY = { PICKUP: 'pickup', SHIP: 'ship' };

/**
 * rates: [{ min_bottles, max_bottles (null = no upper limit), price_cents }]
 * Returns the cost in cents, or null when no tier covers this many bottles
 * (then shipping isn't possible for this order).
 */
export function shippingCents(rates, bottles, delivery) {
  if (delivery === DELIVERY.PICKUP) return 0;
  if (!Number.isSafeInteger(bottles) || bottles <= 0) return null;
  const tier = (rates || []).find(
    (r) => bottles >= r.min_bottles && (r.max_bottles == null || bottles <= r.max_bottles)
  );
  return tier ? tier.price_cents : null;
}

/** Whether shipping is offered at all (at least one tier exists). */
export const canShip = (rates) => (rates || []).length > 0;

/** "1–2 flessen", "7+ flessen" for the tier list on the order page. */
export function tierLabel(rate) {
  if (rate.max_bottles == null) return `${rate.min_bottles}+ flessen`;
  if (rate.min_bottles === rate.max_bottles) {
    return `${rate.min_bottles} ${rate.min_bottles === 1 ? 'fles' : 'flessen'}`;
  }
  return `${rate.min_bottles}–${rate.max_bottles} flessen`;
}
