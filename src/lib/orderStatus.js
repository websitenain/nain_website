// Must match the check constraint on orders.status (Documentation/databases/04_orders.sql).
export const ORDER_STATUSES = [
  { value: 'nieuw', label: 'Nieuw' },
  { value: 'betaald', label: 'Betaald' },
  { value: 'verzonden', label: 'Verzonden' },
  { value: 'afgehaald', label: 'Afgehaald' },
  { value: 'geannuleerd', label: 'Geannuleerd' },
];

export const statusLabel = (value) => ORDER_STATUSES.find((s) => s.value === value)?.label ?? value;
