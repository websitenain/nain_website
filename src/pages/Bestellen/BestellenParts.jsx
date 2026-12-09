import { useState } from 'react';
import Stepper from '../../components/Stepper';
import { formatEuro, formatEuroWhole } from '../../lib/money';
import { formatIban } from '../../lib/iban';
import { MAX_QUANTITY, FIELD_LIMITS } from '../../lib/orderRules';
import { DELIVERY, FREE_SHIPPING_FROM_CENTS, tierLabel } from '../../lib/shipping';
import { PICKUP_INFO, SHIPPING_INFO, COMPANY } from '../../lib/company';
import { PRODUCT_PHOTO_FALLBACK, PRODUCT_PHOTOS } from '../../lib/content';
import { FIELD_MESSAGES, FIELD_ORDER, ORDER_EMAIL_ENABLED } from '../../hooks/useOrder';

export const fieldId = (name) => `order-${name}`;

export function focusFirstError(errors) {
  const first = FIELD_ORDER.find((name) => errors?.[name]);
  if (!first) return;
  const el = document.getElementById(fieldId(first));
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.focus({ preventScroll: true });
}

function FieldError({ name, code }) {
  if (!code) return null;
  return <p id={`${fieldId(name)}-error`} className="field-error">{FIELD_MESSAGES[code] ?? code}</p>;
}

function TextField({ order, name, label, type = 'text', autoComplete, optional, multiline, inputMode, hint }) {
  const code = order.errors[name];
  const describedBy = [code && `${fieldId(name)}-error`, hint && `${fieldId(name)}-hint`].filter(Boolean).join(' ') || undefined;
  const props = {
    id: fieldId(name),
    name,
    value: order.form[name],
    onChange: (e) => order.setField(name, e.target.value),
    maxLength: FIELD_LIMITS[name],
    autoComplete,
    inputMode,
    'aria-invalid': code ? 'true' : undefined,
    'aria-describedby': describedBy,
    required: !optional,
  };

  return (
    <div className="field">
      <label className="field-label" htmlFor={fieldId(name)}>
        {label} {optional && <span className="field-optional">(optioneel)</span>}
      </label>
      {multiline ? <textarea className="textarea" {...props} /> : <input className="input" type={type} {...props} />}
      {hint && <p id={`${fieldId(name)}-hint`} className="field-hint">{hint}</p>}
      <FieldError name={name} code={code} />
    </div>
  );
}

export function ProductList({ order }) {
  if (order.loading) return <p className="muted">Producten laden…</p>;
  if (order.error) {
    return <p className="notice notice-error">De producten konden niet geladen worden. Herlaad de pagina of neem contact met ons op.</p>;
  }
  if (order.products.length === 0) {
    return <p className="notice">Er zijn momenteel geen producten te koop. Kom binnenkort terug!</p>;
  }

  return (
    <div id={fieldId('cart')} tabIndex={-1} className="order-products">
      <ul className="order-product-list">
        {order.products.map((product) => (
          <li key={product.id} className="card order-product">
            <img
              className="photo order-product-photo"
              src={product.image_url || PRODUCT_PHOTOS[product.slug] || PRODUCT_PHOTO_FALLBACK}
              alt=""
              loading="lazy"
            />
            <div className="order-product-body">
              <h3 className="order-product-name">{product.name}</h3>
              <p className="muted order-product-meta">
                {[product.volume_ml && `${product.volume_ml / 10} cl`, product.abv && `${String(product.abv).replace('.', ',')}% vol`]
                  .filter(Boolean).join(' · ')}
              </p>
              {product.description && <p className="order-product-desc">{product.description}</p>}
              <div className="order-product-foot">
                <span className="order-product-price">{formatEuro(product.price_cents)}</span>
                <Stepper
                  label={product.name}
                  quantity={order.cart[product.id] ?? 0}
                  max={MAX_QUANTITY}
                  onChange={(q) => order.setQuantity(product, q)}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <FieldError name="cart" code={order.errors.cart} />
    </div>
  );
}

export function DeliveryChoice({ order }) {
  const ship = order.form.delivery === DELIVERY.SHIP;

  return (
    <fieldset className="order-fieldset">
      <legend className="section-title">Levering</legend>
      <div id={fieldId('delivery')} tabIndex={-1} className="order-delivery">
        <label className="card order-option" data-checked={!ship}>
          <input
            type="radio"
            name="delivery"
            value={DELIVERY.PICKUP}
            checked={!ship}
            onChange={() => order.setField('delivery', DELIVERY.PICKUP)}
          />
          <span>
            <strong>Afhalen</strong> <span className="muted">· gratis</span>
            <span className="order-option-text">{PICKUP_INFO}</span>
          </span>
        </label>

        <label className="card order-option" data-checked={ship}>
          <input
            type="radio"
            name="delivery"
            value={DELIVERY.SHIP}
            checked={ship}
            onChange={() => order.setField('delivery', DELIVERY.SHIP)}
          />
          <span>
            <strong>Verzenden</strong> <span className="muted">· gratis vanaf {formatEuroWhole(FREE_SHIPPING_FROM_CENTS)}</span>
            <span className="order-option-text">{SHIPPING_INFO}</span>
            {order.rates.length > 0 ? (
              <span className="order-tiers">
                <span>Onder {formatEuroWhole(FREE_SHIPPING_FROM_CENTS)}:</span>
                {order.rates.map((rate) => (
                  <span key={rate.id} className="order-tier">
                    {tierLabel(rate)}: <strong>{formatEuro(rate.price_cents)}</strong>
                  </span>
                ))}
              </span>
            ) : (
              <span className="order-option-text">
                Voor bestellingen onder {formatEuroWhole(FREE_SHIPPING_FROM_CENTS)} kan je voorlopig enkel afhalen.
              </span>
            )}
          </span>
        </label>
      </div>
      <FieldError name="delivery" code={order.errors.delivery} />

      {ship && (
        <div className="order-address">
          <TextField order={order} name="street" label="Straat en huisnummer" autoComplete="shipping street-address" />
          <div className="order-address-row">
            <TextField order={order} name="postcode" label="Postcode" autoComplete="shipping postal-code" inputMode="numeric" />
            <TextField order={order} name="city" label="Gemeente" autoComplete="shipping address-level2" />
          </div>
        </div>
      )}
    </fieldset>
  );
}

export function CustomerFields({ order }) {
  return (
    <fieldset className="order-fieldset">
      <legend className="section-title">Jouw gegevens</legend>
      <div className="order-customer">
        <TextField order={order} name="customerName" label="Naam" autoComplete="name" />
        <TextField
          order={order}
          name="customerEmail"
          label="E-mailadres"
          type="email"
          autoComplete="email"
          hint={ORDER_EMAIL_ENABLED ? 'Je ontvangt hier een bevestiging met de betaalgegevens.' : undefined}
        />
        <TextField order={order} name="customerPhone" label="Telefoon" type="tel" autoComplete="tel" />
        <TextField order={order} name="note" label="Opmerking" optional multiline />
      </div>
      {/* Honeypot: hidden from people; only bots fill it in. */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="order-website">Website</label>
        <input
          id="order-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={order.form.website}
          onChange={(e) => order.setField('website', e.target.value)}
        />
      </div>
    </fieldset>
  );
}

export function Summary({ order }) {
  const ship = order.form.delivery === DELIVERY.SHIP;

  return (
    <div className="order-summary-lines">
      {order.lines.length === 0 ? (
        <p className="muted">Nog niets gekozen.</p>
      ) : (
        <ul className="order-lines">
          {order.lines.map((line) => (
            <li key={line.product.id} className="order-line">
              <span>{line.quantity} × {line.product.name}</span>
              <span>{formatEuro(line.totalCents)}</span>
            </li>
          ))}
        </ul>
      )}
      <dl className="order-totals">
        <div className="order-total-row">
          <dt>Subtotaal</dt>
          <dd>{formatEuro(order.subtotalCents)}</dd>
        </div>
        <div className="order-total-row">
          <dt>{ship ? 'Verzending' : 'Afhalen'}</dt>
          <dd>{order.shippingCents === null ? '—' : order.shippingCents === 0 ? 'gratis' : formatEuro(order.shippingCents)}</dd>
        </div>
        <div className="order-total-row order-total-grand">
          <dt>Totaal</dt>
          <dd>{formatEuro(order.totalCents)}</dd>
        </div>
      </dl>
      {ship && order.subtotalCents > 0 && order.subtotalCents < FREE_SHIPPING_FROM_CENTS && (
        <p className="field-hint">
          Nog {formatEuro(FREE_SHIPPING_FROM_CENTS - order.subtotalCents)} tot gratis verzending.
        </p>
      )}
    </div>
  );
}

export function AgeCheck({ order }) {
  const code = order.errors.ageConfirmed;
  return (
    <div className="field">
      <label className="check">
        <input
          id={fieldId('ageConfirmed')}
          type="checkbox"
          checked={order.form.ageConfirmed}
          onChange={(e) => order.setField('ageConfirmed', e.target.checked)}
          aria-invalid={code ? 'true' : undefined}
          aria-describedby={code ? `${fieldId('ageConfirmed')}-error` : undefined}
          required
        />
        <span>Ik bevestig dat ik 18 jaar of ouder ben.</span>
      </label>
      <FieldError name="ageConfirmed" code={code} />
    </div>
  );
}

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          // Clipboard blocked: the value is still visible to copy by hand.
        }
      }}
      aria-label={`${label} kopiëren`}
    >
      {copied ? 'Gekopieerd' : 'Kopieer'}
    </button>
  );
}

function PayRow({ label, value, copyValue, mono }) {
  return (
    <div className="pay-row">
      <dt>{label}</dt>
      <dd className={mono ? 'pay-mono' : undefined}>{value}</dd>
      <dd className="pay-copy">{copyValue && <CopyButton value={copyValue} label={label} />}</dd>
    </div>
  );
}

export function Confirmation({ result }) {
  const needsPayment = result.totalCents > 0;
  const ship = result.delivery === DELIVERY.SHIP;

  return (
    <div className="order-confirmation">
      <header className="page-header">
        <p className="kicker">Bestelling {result.orderId}</p>
        <h1 className="page-title">Bedankt, {result.customerName.split(/\s+/)[0]}!</h1>
        <p className="lead">
          Je bestelling is goed ontvangen.
          {result.emailSent ? ` We stuurden een bevestiging naar ${result.email}.` : ''}
        </p>
      </header>

      <div className="order-confirmation-grid">
        {needsPayment && (
          <section className="card order-pay" aria-labelledby="pay-title">
            <h2 id="pay-title" className="section-title">Betalen</h2>
            <p>
              Schrijf het bedrag over met de <strong>gestructureerde mededeling</strong>, zodat we je betaling aan
              deze bestelling kunnen koppelen. We maken je bestelling klaar zodra je betaling binnen is.
            </p>
            <dl className="pay-list">
              <PayRow label="Bedrag" value={formatEuro(result.totalCents)} copyValue={(result.totalCents / 100).toFixed(2).replace('.', ',')} />
              <PayRow label="Rekening" value={formatIban(result.iban)} copyValue={result.iban} mono />
              <PayRow label="Begunstigde" value={result.beneficiary} />
              <PayRow label="Mededeling" value={result.paymentReference} copyValue={result.paymentReference} mono />
            </dl>
            {result.qrDataUrl && (
              <div className="pay-qr">
                <img src={result.qrDataUrl} width="180" height="180" alt="Betaal-QR-code" />
                <p className="muted">Scan deze code met je bank-app: rekening, bedrag en mededeling worden automatisch ingevuld.</p>
              </div>
            )}
          </section>
        )}

        <section className="card" aria-labelledby="overview-title">
          <h2 id="overview-title" className="section-title">Overzicht</h2>
          <ul className="order-lines">
            {result.items.map((item) => (
              <li key={item.product_name} className="order-line">
                <span>{item.quantity} × {item.product_name}</span>
                <span>{formatEuro(item.unit_price_cents * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="order-totals">
            <div className="order-total-row">
              <dt>{ship ? 'Verzending' : 'Afhalen'}</dt>
              <dd>{result.shippingCents === 0 ? 'gratis' : formatEuro(result.shippingCents)}</dd>
            </div>
            <div className="order-total-row order-total-grand">
              <dt>Totaal</dt>
              <dd>{formatEuro(result.totalCents)}</dd>
            </div>
          </dl>
          <p className="order-confirmation-delivery">
            {ship
              ? <>Verzenden naar: {result.street}, {result.postcode} {result.city}</>
              : PICKUP_INFO}
          </p>
          <p className="muted">
            Vragen? Bel {COMPANY.people.map((p) => `${p.name} (${p.phone})`).join(' of ')} en vermeld je bestelnummer.
          </p>
        </section>
      </div>
    </div>
  );
}
