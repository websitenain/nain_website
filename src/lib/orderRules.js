// Order validation shared by the order page (useOrder) and the submit-order function,
// so the form flags exactly what the server refuses.

// Deliberately narrower than RFC 5322: no quoted local parts or comments, which mail
// libraries have parsed in surprising ways.
export const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
export const PHONE_RE = /^[0-9+()./ -]{6,40}$/;
// Belgian postcodes: 1000–9999.
export const POSTCODE_RE = /^[1-9][0-9]{3}$/;

export const FIELD_LIMITS = {
  customerName: 120,
  customerEmail: 254,
  customerPhone: 40,
  street: 160,
  postcode: 4,
  city: 80,
  note: 1000,
};

export const MAX_QUANTITY = 24;
export const MAX_LINES = 20;

/** Trimmed text, null when empty, undefined when it isn't a string or is too long. */
export function cleanText(value, maxLength, { multiline = false } = {}) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') return undefined;
  let text = value.replace(/\r\n?/g, '\n').trim();
  if (!multiline) text = text.replace(/\s+/g, ' ');
  if (!text) return null;
  return text.length > maxLength ? undefined : text;
}

/**
 * Checks the customer part of an order. Returns { errors: { field: CODE } } where CODE is
 * one of INVALID_NAME, INVALID_EMAIL, INVALID_PHONE, INVALID_STREET, INVALID_POSTCODE,
 * INVALID_CITY, INVALID_DELIVERY, AGE_NOT_CONFIRMED, INVALID_NOTE; and the cleaned values.
 */
export function checkCustomer(input) {
  const errors = {};
  const customerName = cleanText(input.customerName, FIELD_LIMITS.customerName);
  const customerEmail = cleanText(input.customerEmail, FIELD_LIMITS.customerEmail);
  const customerPhone = cleanText(input.customerPhone, FIELD_LIMITS.customerPhone);
  const note = cleanText(input.note, FIELD_LIMITS.note, { multiline: true });
  const delivery = input.delivery;

  if (!customerName) errors.customerName = 'INVALID_NAME';
  if (!customerEmail || !EMAIL_RE.test(customerEmail)) errors.customerEmail = 'INVALID_EMAIL';
  // Phone is required: pickup and delivery are arranged by phone.
  if (!customerPhone || !PHONE_RE.test(customerPhone)) errors.customerPhone = 'INVALID_PHONE';
  if (note === undefined) errors.note = 'INVALID_NOTE';
  if (delivery !== 'pickup' && delivery !== 'ship') errors.delivery = 'INVALID_DELIVERY';
  if (input.ageConfirmed !== true) errors.ageConfirmed = 'AGE_NOT_CONFIRMED';

  let street = null;
  let postcode = null;
  let city = null;
  if (delivery === 'ship') {
    street = cleanText(input.street, FIELD_LIMITS.street);
    postcode = cleanText(input.postcode, FIELD_LIMITS.postcode);
    city = cleanText(input.city, FIELD_LIMITS.city);
    if (!street) errors.street = 'INVALID_STREET';
    if (!postcode || !POSTCODE_RE.test(postcode)) errors.postcode = 'INVALID_POSTCODE';
    if (!city) errors.city = 'INVALID_CITY';
  }

  return {
    errors,
    values: {
      customerName,
      customerEmail: customerEmail ? customerEmail.toLowerCase() : customerEmail,
      customerPhone,
      note,
      delivery,
      street,
      postcode,
      city,
    },
  };
}
