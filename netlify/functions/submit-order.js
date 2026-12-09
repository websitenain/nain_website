import { createHmac } from "node:crypto";
import { getSupabaseAdmin } from "./_shared/requireAdmin.js";
import {
  isMailerConfigured,
  isOrderEmailEnabled,
  sendCustomerConfirmation,
  sendOwnerNotification,
} from "./_shared/mailer.js";
import { epcQrPayload, qrDataUrl } from "./_shared/payment.js";
import { COMPANY } from "../../src/lib/company.js";
import { checkCustomer, MAX_LINES, MAX_QUANTITY } from "../../src/lib/orderRules.js";
import { shippingCents } from "../../src/lib/shipping.js";

// Public: anyone can order without logging in, so everything the browser sends is checked
// here. Turnstile keeps bots out, the rate limits keep the confirmation mail from being
// used to spam an address, and prices and shipping always come from the database.
// Adapted from the club site's submit-sale-order.js.

const RATE_WINDOW_MS = 60 * 60 * 1000;
const MAX_ORDERS_PER_IP = 10;
const MAX_ORDERS_PER_EMAIL = 5;
const TURNSTILE_ACTION = "order";

const fail = (error, status, extra = {}) => Response.json({ error, ...extra }, { status });

const isPositiveInt = (value) => Number.isSafeInteger(value) && value > 0;

function parseItems(items) {
  if (!Array.isArray(items) || items.length === 0) return { error: "EMPTY_ORDER" };
  if (items.length > MAX_LINES) return { error: "INVALID_ITEMS" };

  const seen = new Set();
  const lines = [];
  for (const item of items) {
    const productId = item?.productId;
    const quantity = item?.quantity;
    if (!isPositiveInt(productId) || !isPositiveInt(quantity) || quantity > MAX_QUANTITY || seen.has(productId)) {
      return { error: "INVALID_ITEMS" };
    }
    seen.add(productId);
    lines.push({ productId, quantity });
  }
  return { lines };
}

async function verifyTurnstile(token, ip) {
  if (typeof token !== "string" || !token || token.length > 2048) return false;

  const form = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token });
  if (ip) form.set("remoteip", ip);

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5000),
    });
    const data = await res.json();
    // A token minted for another action of the same site key doesn't count.
    return data?.success === true && (!data.action || data.action === TURNSTILE_ACTION);
  } catch (err) {
    console.error("Turnstile controle mislukt:", err);
    return false;
  }
}

export default async (request, context) => {
  if (request.method !== "POST") {
    return fail("METHOD_NOT_ALLOWED", 405);
  }

  if (!process.env.TURNSTILE_SECRET_KEY) {
    console.error("TURNSTILE_SECRET_KEY ontbreekt");
    return fail("NOT_CONFIGURED", 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return fail("INVALID_BODY", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return fail("INVALID_BODY", 400);
  }

  // Honeypot: a field people never see, so only form-filling bots put something in it.
  if (body.website) {
    return fail("INVALID_BODY", 400);
  }

  const { errors, values: customer } = checkCustomer(body);
  const [firstField] = Object.keys(errors);
  if (firstField) {
    return fail(errors[firstField], 400, { field: firstField });
  }

  const parsedItems = parseItems(body.items);
  if (parsedItems.error) {
    return fail(parsedItems.error, 400, parsedItems.error === "EMPTY_ORDER" ? { field: "cart" } : {});
  }

  const ip = context?.ip || request.headers.get("x-nf-client-connection-ip") || "";

  if (!(await verifyTurnstile(body.turnstileToken, ip))) {
    return fail("TURNSTILE_FAILED", 403);
  }

  const supabase = getSupabaseAdmin();

  // Only a keyed hash of the IP is stored, and only to count recent orders.
  const ipHash = ip
    ? createHmac("sha256", process.env.TURNSTILE_SECRET_KEY).update(ip).digest("hex").slice(0, 32)
    : null;
  const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
  const countRecent = (column, value) =>
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq(column, value)
      .gte("created_at", since);

  const [ipResult, emailResult] = await Promise.all([
    ipHash ? countRecent("ip_hash", ipHash) : Promise.resolve({ count: 0 }),
    countRecent("customer_email", customer.customerEmail),
  ]);
  if (ipResult.error || emailResult.error) {
    console.error("Bestellingen tellen mislukt:", ipResult.error || emailResult.error);
    return fail("SAVE_FAILED", 500);
  }
  if (ipResult.count >= MAX_ORDERS_PER_IP || emailResult.count >= MAX_ORDERS_PER_EMAIL) {
    return fail("TOO_MANY_ORDERS", 429);
  }

  const [productsResult, ratesResult] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, price_cents, is_active, rank")
      .in("id", parsedItems.lines.map((l) => l.productId)),
    supabase.from("shipping_rates").select("min_bottles, max_bottles, price_cents"),
  ]);
  if (productsResult.error || ratesResult.error) {
    console.error("Producten opzoeken mislukt:", productsResult.error || ratesResult.error);
    return fail("SAVE_FAILED", 500);
  }

  const productsById = new Map((productsResult.data || []).map((p) => [p.id, p]));
  const lineRows = [];
  for (const line of parsedItems.lines) {
    const product = productsById.get(line.productId);
    if (!product || !product.is_active) {
      return fail("PRODUCT_UNAVAILABLE", 409);
    }
    lineRows.push({
      product_id: product.id,
      product_name: product.name,
      unit_price_cents: product.price_cents,
      quantity: line.quantity,
      rank: product.rank,
    });
  }
  lineRows.sort((a, b) => a.rank - b.rank || a.product_name.localeCompare(b.product_name, "nl"));
  const savedLines = lineRows.map(({ rank, ...row }) => row);

  const bottles = savedLines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotalCents = savedLines.reduce((sum, l) => sum + l.unit_price_cents * l.quantity, 0);
  const shipping = shippingCents(ratesResult.data, bottles, customer.delivery, subtotalCents);
  if (shipping === null) {
    return fail("NO_SHIPPING", 409, { field: "delivery" });
  }
  const totalCents = subtotalCents + shipping;

  // The order and its lines are saved in one transaction (place_order). payment_reference
  // is filled in by a trigger from the new id.
  const { data: savedOrder, error: orderError } = await supabase.rpc("place_order", {
    p_order: {
      customer_name: customer.customerName,
      customer_email: customer.customerEmail,
      customer_phone: customer.customerPhone,
      delivery: customer.delivery,
      street: customer.street,
      postcode: customer.postcode,
      city: customer.city,
      note: customer.note,
      subtotal_cents: subtotalCents,
      shipping_cents: shipping,
      total_cents: totalCents,
      age_confirmed: true,
      ip_hash: ipHash,
    },
    p_lines: savedLines,
  });
  if (orderError) {
    console.error("Bestelling opslaan mislukt:", orderError);
    return fail("SAVE_FAILED", 500);
  }

  // The order is saved from here on: a failed mail is recorded on the order, not reported
  // as an error, and the confirmation screen shows the payment details either way.
  const emailEnabled = isOrderEmailEnabled();
  let emailSent = false;
  if (isMailerConfigured()) {
    const [customerMail, ownerMail] = await Promise.allSettled([
      emailEnabled ? sendCustomerConfirmation({ order: savedOrder, lines: savedLines }) : Promise.resolve(null),
      sendOwnerNotification({ order: savedOrder, lines: savedLines }),
    ]);
    if (ownerMail.status === "rejected") {
      console.error("Melding aan NAIN versturen mislukt:", ownerMail.reason);
    }
    if (emailEnabled) {
      emailSent = customerMail.status === "fulfilled";
      if (!emailSent) console.error("Bevestigingsmail versturen mislukt:", customerMail.reason);
      const { error: statusError } = await supabase
        .from("orders")
        .update(
          emailSent
            ? { email_sent_at: new Date().toISOString(), email_error: null }
            : { email_error: String(customerMail.reason?.message || customerMail.reason).slice(0, 500) }
        )
        .eq("id", savedOrder.id);
      if (statusError) console.error("Mailstatus opslaan mislukt:", statusError);
    }
  }

  let qr = null;
  if (totalCents > 0) {
    try {
      qr = await qrDataUrl(
        epcQrPayload({
          beneficiary: COMPANY.legalName,
          iban: COMPANY.iban,
          amountCents: totalCents,
          reference: savedOrder.payment_reference,
        })
      );
    } catch (err) {
      console.error("QR-code maken mislukt:", err);
    }
  }

  return Response.json({
    orderId: savedOrder.id,
    createdAt: savedOrder.created_at,
    subtotalCents,
    shippingCents: shipping,
    totalCents,
    paymentReference: savedOrder.payment_reference,
    iban: COMPANY.iban,
    beneficiary: COMPANY.legalName,
    qrDataUrl: qr,
    customerName: savedOrder.customer_name,
    email: savedOrder.customer_email,
    delivery: savedOrder.delivery,
    street: savedOrder.street,
    postcode: savedOrder.postcode,
    city: savedOrder.city,
    emailEnabled,
    emailSent,
    items: savedLines.map(({ product_id, ...item }) => item),
  });
};
