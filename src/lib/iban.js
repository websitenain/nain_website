/** "BE37103604529128" → "BE37 1036 0452 9128". */
export function formatIban(iban) {
  return String(iban ?? '').replace(/\s+/g, '').toUpperCase().replace(/(.{4})(?=.)/g, '$1 ');
}
