import QRCode from "qrcode";

/**
 * Belgian structured communication ("gestructureerde mededeling") for an order id:
 * the id padded to 10 digits plus 2 check digits (id mod 97, where 0 becomes 97),
 * shown as +++123/4567/89012+++.
 * Must stay identical to public.orders_set_payment_reference() in
 * Documentation/databases/04_orders.sql, which fills orders.payment_reference.
 */
export function structuredReference(orderId) {
  const id = BigInt(orderId);
  if (id <= 0n || id > 9_999_999_999n) {
    throw new RangeError("orderId out of range for a structured communication");
  }
  const check = Number(id % 97n) || 97;
  const digits = id.toString().padStart(10, "0") + String(check).padStart(2, "0");
  return `+++${digits.slice(0, 3)}/${digits.slice(3, 7)}/${digits.slice(7)}+++`;
}

/** "BE68 5390 0754 7034" → "BE68539007547034". */
export function normalizeIban(iban) {
  return String(iban ?? "").replace(/\s+/g, "").toUpperCase();
}

/** IBAN format plus the ISO 13616 mod-97 check. */
export function isValidIban(iban) {
  const value = normalizeIban(iban);
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(value)) return false;
  if (value.startsWith("BE") && value.length !== 16) return false;

  const rearranged = value.slice(4) + value.slice(0, 4);
  let remainder = 0;
  for (const char of rearranged) {
    const n = char >= "A" ? char.charCodeAt(0) - 55 : Number(char);
    remainder = Number(`${remainder}${n}`) % 97;
  }
  return remainder === 1;
}

/** "BE68539007547034" → "BE68 5390 0754 7034". */
export function formatIban(iban) {
  return normalizeIban(iban).replace(/(.{4})(?=.)/g, "$1 ");
}

const euro = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" });

/** 1250 → "€ 12,50". */
export function formatEuro(cents) {
  return euro.format(cents / 100);
}

/**
 * Text of an EPC QR code ("SEPA QR", EPC069-12 version 002) that banking apps turn into
 * a prefilled transfer.
 * The structured communication goes in the unstructured remittance line. The structured
 * line only takes ISO 11649 "RF" references, and Belgian apps read the +++…+++ form
 * from the unstructured line.
 */
export function epcQrPayload({ beneficiary, iban, amountCents, reference }) {
  const name = String(beneficiary ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 70);
  const amount = `EUR${(amountCents / 100).toFixed(2)}`;
  return [
    "BCD",
    "002",
    "1", // UTF-8
    "SCT",
    "", // BIC: optional within the EEA in version 002
    name,
    normalizeIban(iban),
    amount,
    "", // purpose
    "", // structured (ISO 11649) reference
    String(reference ?? "").slice(0, 140),
  ].join("\n");
}

const QR_OPTIONS = { errorCorrectionLevel: "M", margin: 2, width: 360 };

export function qrPngBuffer(text) {
  return QRCode.toBuffer(text, { ...QR_OPTIONS, type: "png" });
}

export function qrDataUrl(text) {
  return QRCode.toDataURL(text, QR_OPTIONS);
}
