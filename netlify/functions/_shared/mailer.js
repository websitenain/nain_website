import nodemailer from "nodemailer";
import { epcQrPayload, formatEuro, formatIban, qrPngBuffer } from "./payment.js";
import { COMPANY, PICKUP_INFO, RESPONSIBLE_DRINKING } from "../../../src/lib/company.js";

// Adapted from the club site's mailer. SMTP_PORT 465 uses TLS from the start; 587 (the
// default) upgrades with STARTTLS.
let transporter = null;

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
      // A Netlify function is cut off after 10 seconds, and the order is already saved
      // by the time the mail goes out, so give up early instead of timing out the request.
      connectionTimeout: 4000,
      greetingTimeout: 4000,
      socketTimeout: 5000,
    });
  }
  return transporter;
}

export function isMailerConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM);
}

// The customer confirmation is off until the mailbox works: the confirmation screen shows
// the payment details either way. Set VITE_ORDER_EMAIL_ENABLED=true in Netlify to send it.
// The order page reads the same variable (hence the VITE_ prefix), so they always agree.
export function isOrderEmailEnabled() {
  return process.env.VITE_ORDER_EMAIL_ENABLED === "true";
}

const SEND_DEADLINE_MS = 6000;

function withDeadline(promise, ms) {
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("SMTP_TIMEOUT")), ms);
  });
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const multiline = (value) => escapeHtml(value).replace(/\r?\n/g, "<br>");

// Placeholder mail colors; align with src/styles/tokens.css once the design is chosen.
const ACCENT = "#2f5d4a";
const INK = "#1d211f";
const MUTED = "#5d635f";
const LINE = "#ddd6cb";

const deliveryText = (order) =>
  order.delivery === "ship"
    ? `Verzenden naar ${order.street}, ${order.postcode} ${order.city}`
    : PICKUP_INFO;

function buildCustomerHtml({ order, lines, hasQr }) {
  const firstName = String(order.customer_name).trim().split(/\s+/)[0];
  const needsPayment = order.total_cents > 0;

  const rows = lines
    .map(
      (line) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:15px;color:${INK};">${escapeHtml(line.product_name)}</td>
          <td align="center" style="padding:10px 8px;border-bottom:1px solid ${LINE};font-size:15px;color:${MUTED};white-space:nowrap;">${line.quantity} × ${escapeHtml(formatEuro(line.unit_price_cents))}</td>
          <td align="right" style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:15px;color:${INK};white-space:nowrap;">${escapeHtml(formatEuro(line.unit_price_cents * line.quantity))}</td>
        </tr>`
    )
    .join("");

  const paymentBlock = needsPayment
    ? `
      <tr><td style="padding:28px 32px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f3ee;border:1px solid ${LINE};border-left:4px solid ${ACCENT};border-radius:6px;">
          <tr><td style="padding:20px 22px;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${ACCENT};font-weight:bold;">Betalen</p>
            <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${INK};">
              Schrijf het bedrag over met <strong>de gestructureerde mededeling</strong>, zodat we je betaling aan deze bestelling kunnen koppelen.
              We maken je bestelling klaar zodra je betaling binnen is.
            </p>
            <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px;color:${INK};">
              <tr><td style="padding:3px 16px 3px 0;color:${MUTED};">Bedrag</td><td style="padding:3px 0;"><strong>${escapeHtml(formatEuro(order.total_cents))}</strong></td></tr>
              <tr><td style="padding:3px 16px 3px 0;color:${MUTED};">Rekening</td><td style="padding:3px 0;font-family:Consolas,Menlo,monospace;">${escapeHtml(formatIban(COMPANY.iban))}</td></tr>
              <tr><td style="padding:3px 16px 3px 0;color:${MUTED};">Begunstigde</td><td style="padding:3px 0;">${escapeHtml(COMPANY.legalName)}</td></tr>
              <tr><td style="padding:3px 16px 3px 0;color:${MUTED};vertical-align:top;">Mededeling</td><td style="padding:3px 0;font-family:Consolas,Menlo,monospace;font-size:17px;font-weight:bold;letter-spacing:0.5px;">${escapeHtml(order.payment_reference)}</td></tr>
            </table>
            ${
              hasQr
                ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:18px;"><tr>
                    <td style="vertical-align:middle;"><img src="cid:payment-qr" width="150" height="150" alt="Betaal-QR-code" style="display:block;border:0;"></td>
                    <td style="vertical-align:middle;padding-left:14px;font-size:13px;line-height:1.5;color:${MUTED};">Scan deze code met je bank-app: rekening, bedrag en mededeling worden dan automatisch ingevuld.</td>
                  </tr></table>`
                : ""
            }
          </td></tr>
        </table>
      </td></tr>`
    : "";

  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NAIN Spirits — bestelling ${order.id}</title>
</head>
<body style="margin:0;padding:0;background:#ece7df;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ece7df;">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border-radius:8px;overflow:hidden;">
        <tr><td style="background:${INK};padding:22px 32px;">
          <p style="margin:0;font-family:Georgia,serif;font-size:24px;font-weight:bold;color:#FFFFFF;">NAIN Spirits</p>
        </td></tr>

        <tr><td style="padding:28px 32px 0;">
          <p style="margin:0 0 12px;font-size:16px;color:${INK};">Dag ${escapeHtml(firstName)},</p>
          <p style="margin:0;font-size:15px;line-height:1.6;color:${INK};">
            Bedankt voor je bestelling! Hieronder vind je een overzicht${needsPayment ? " en de gegevens om te betalen" : ""}.
          </p>
          <p style="margin:18px 0 0;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};">
            Bestelnummer <strong style="color:${INK};">${order.id}</strong>
          </p>
        </td></tr>

        <tr><td style="padding:12px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${rows}
            <tr>
              <td colspan="2" style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:15px;color:${MUTED};">${order.delivery === "ship" ? "Verzending" : "Afhalen"}</td>
              <td align="right" style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:15px;color:${INK};white-space:nowrap;">${order.shipping_cents === 0 ? "gratis" : escapeHtml(formatEuro(order.shipping_cents))}</td>
            </tr>
            <tr>
              <td colspan="2" style="padding:14px 0 0;font-size:16px;font-weight:bold;color:${INK};">Totaal</td>
              <td align="right" style="padding:14px 0 0;font-size:16px;font-weight:bold;color:${INK};white-space:nowrap;">${escapeHtml(formatEuro(order.total_cents))}</td>
            </tr>
          </table>
        </td></tr>

        ${paymentBlock}

        <tr><td style="padding:28px 32px 0;">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};font-weight:bold;">${order.delivery === "ship" ? "Verzending" : "Afhalen"}</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:${INK};">${escapeHtml(deliveryText(order))}</p>
        </td></tr>

        ${
          order.note
            ? `<tr><td style="padding:20px 32px 0;">
                <p style="margin:0 0 6px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};font-weight:bold;">Jouw opmerking</p>
                <p style="margin:0;font-size:14px;line-height:1.6;color:${INK};">${multiline(order.note)}</p>
              </td></tr>`
            : ""
        }

        <tr><td style="padding:28px 32px 28px;">
          <p style="margin:0;font-size:13px;line-height:1.6;color:${MUTED};">
            Vragen over je bestelling? Antwoord op deze e-mail of bel ${COMPANY.people.map((p) => `${escapeHtml(p.name)} (${escapeHtml(p.phone)})`).join(" of ")}.
          </p>
        </td></tr>

        <tr><td style="background:#f6f3ee;border-top:1px solid ${LINE};padding:16px 32px;">
          <p style="margin:0;font-size:12px;line-height:1.6;color:${MUTED};">
            ${escapeHtml(COMPANY.legalName)} · ${escapeHtml(COMPANY.street)}, ${escapeHtml(COMPANY.postcode)} ${escapeHtml(COMPANY.city)} · BTW ${escapeHtml(COMPANY.vat)}<br>
            ${escapeHtml(RESPONSIBLE_DRINKING)}${COMPANY.siteUrl ? `<br><a href="${escapeHtml(COMPANY.siteUrl)}" style="color:${MUTED};">${escapeHtml(COMPANY.siteUrl.replace(/^https?:\/\//, ""))}</a>` : ""}
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function buildCustomerText({ order, lines }) {
  const firstName = String(order.customer_name).trim().split(/\s+/)[0];
  const text = [
    `Dag ${firstName},`,
    "",
    "Bedankt voor je bestelling bij NAIN Spirits!",
    "",
    `Bestelnummer: ${order.id}`,
    "",
    ...lines.map((l) => `${l.quantity} x ${l.product_name} à ${formatEuro(l.unit_price_cents)} = ${formatEuro(l.unit_price_cents * l.quantity)}`),
    `${order.delivery === "ship" ? "Verzending" : "Afhalen"}: ${order.shipping_cents === 0 ? "gratis" : formatEuro(order.shipping_cents)}`,
    `Totaal: ${formatEuro(order.total_cents)}`,
  ];

  if (order.total_cents > 0) {
    text.push(
      "",
      "BETALEN",
      "Schrijf het bedrag over met de gestructureerde mededeling, zodat we je betaling aan deze bestelling kunnen koppelen.",
      `Bedrag: ${formatEuro(order.total_cents)}`,
      `Rekening: ${formatIban(COMPANY.iban)}`,
      `Begunstigde: ${COMPANY.legalName}`,
      `Mededeling: ${order.payment_reference}`
    );
  }

  text.push("", order.delivery === "ship" ? "VERZENDING" : "AFHALEN", deliveryText(order));
  if (order.note) text.push("", "Jouw opmerking:", order.note);
  text.push(
    "",
    `Vragen? Antwoord op deze e-mail of bel ${COMPANY.people.map((p) => `${p.name} (${p.phone})`).join(" of ")}.`,
    "",
    `${COMPANY.legalName} · ${COMPANY.street}, ${COMPANY.postcode} ${COMPANY.city}`,
    RESPONSIBLE_DRINKING
  );
  return text.join("\n");
}

/**
 * Sends the order confirmation with the payment details to the customer.
 * `order` is an orders row, `lines` its order_lines rows.
 * Throws when the mailbox isn't configured or the SMTP server refuses or times out.
 */
export async function sendCustomerConfirmation({ order, lines }) {
  if (!isMailerConfigured()) throw new Error("MAILER_NOT_CONFIGURED");

  const attachments = [];
  if (order.total_cents > 0) {
    const png = await qrPngBuffer(
      epcQrPayload({
        beneficiary: COMPANY.legalName,
        iban: COMPANY.iban,
        amountCents: order.total_cents,
        reference: order.payment_reference,
      })
    );
    attachments.push({
      filename: "betaal-qr.png",
      content: png,
      contentType: "image/png",
      cid: "payment-qr",
      contentDisposition: "inline",
    });
  }

  await withDeadline(
    getTransporter().sendMail({
      from: process.env.MAIL_FROM,
      to: { name: order.customer_name, address: order.customer_email },
      replyTo: process.env.ORDER_NOTIFY_TO?.split(",")[0]?.trim() || COMPANY.email || undefined,
      subject: `Je bestelling ${order.id} bij NAIN Spirits`,
      text: buildCustomerText({ order, lines }),
      html: buildCustomerHtml({ order, lines, hasQr: attachments.length > 0 }),
      attachments,
    }),
    SEND_DEADLINE_MS
  );
}

/** Plain-text heads-up to the owners (ORDER_NOTIFY_TO). Does nothing when that isn't set. */
export async function sendOwnerNotification({ order, lines }) {
  const to = process.env.ORDER_NOTIFY_TO;
  if (!to) return;
  if (!isMailerConfigured()) throw new Error("MAILER_NOT_CONFIGURED");

  const text = [
    `Nieuwe bestelling ${order.id} — ${formatEuro(order.total_cents)}`,
    "",
    ...lines.map((l) => `${l.quantity} x ${l.product_name}`),
    "",
    `Levering: ${order.delivery === "ship" ? `verzenden naar ${order.street}, ${order.postcode} ${order.city}` : "afhalen"}`,
    `Verzendkosten: ${formatEuro(order.shipping_cents)}`,
    `Mededeling: ${order.payment_reference}`,
    "",
    `Klant: ${order.customer_name}`,
    `E-mail: ${order.customer_email}`,
    `Telefoon: ${order.customer_phone}`,
    ...(order.note ? ["", "Opmerking:", order.note] : []),
    "",
    "Bekijk en beheer de bestelling op /admin.",
  ].join("\n");

  await withDeadline(
    getTransporter().sendMail({
      from: process.env.MAIL_FROM,
      to,
      replyTo: { name: order.customer_name, address: order.customer_email },
      subject: `Nieuwe bestelling ${order.id} — ${order.customer_name}`,
      text,
    }),
    SEND_DEADLINE_MS
  );
}
