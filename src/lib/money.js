const euro = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' });

/** 1250 → "€ 12,50". */
export function formatEuro(cents) {
  return euro.format((cents ?? 0) / 100);
}

const euroWhole = new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

/** 10000 → "€ 100", for round amounts in running text. */
export function formatEuroWhole(cents) {
  return euroWhole.format((cents ?? 0) / 100);
}

/**
 * What an admin types in a price field ("12,50", "12.5", "€ 12") → 1250, or null when it
 * isn't a valid amount.
 */
export function parseEuroToCents(input) {
  const text = String(input ?? '').replace(/[€\s]/g, '').replace(',', '.');
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(text)) return null;
  return Math.round(Number(text) * 100);
}

/** 1250 → "12,50", for a price input. */
export function centsToInput(cents) {
  return ((cents ?? 0) / 100).toFixed(2).replace('.', ',');
}
