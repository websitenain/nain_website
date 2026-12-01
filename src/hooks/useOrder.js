import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { callFunction } from '../lib/netlifyFunctions';
import { checkCustomer, MAX_QUANTITY } from '../lib/orderRules';
import { canShip, DELIVERY, shippingCents } from '../lib/shipping';

// Same flag as the submit-order function reads, so page and server agree on whether a mail goes out.
export const ORDER_EMAIL_ENABLED = import.meta.env.VITE_ORDER_EMAIL_ENABLED === 'true';

const EMPTY_FORM = {
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  delivery: DELIVERY.PICKUP,
  street: '',
  postcode: '',
  city: '',
  note: '',
  ageConfirmed: false,
  website: '', // honeypot: hidden from people, bots fill it in
};

export const FIELD_MESSAGES = {
  INVALID_NAME: 'Vul je naam in.',
  INVALID_EMAIL: ORDER_EMAIL_ENABLED
    ? 'Vul een geldig e-mailadres in. Je bevestiging komt daar terecht.'
    : 'Vul een geldig e-mailadres in, zodat we je kunnen bereiken over je bestelling.',
  INVALID_PHONE: 'Vul een geldig telefoonnummer in.',
  INVALID_STREET: 'Vul je straat en huisnummer in.',
  INVALID_POSTCODE: 'Vul een Belgische postcode in (4 cijfers).',
  INVALID_CITY: 'Vul je gemeente in.',
  INVALID_NOTE: 'Je opmerking is te lang.',
  INVALID_DELIVERY: 'Kies afhalen of verzenden.',
  AGE_NOT_CONFIRMED: 'Je moet 18 jaar of ouder zijn om alcohol te bestellen.',
  EMPTY_ORDER: 'Kies minstens één fles.',
  NO_SHIPPING: 'Verzenden is niet mogelijk voor dit aantal flessen. Kies afhalen of neem contact met ons op.',
};

const ERROR_MESSAGES = {
  TURNSTILE_PENDING: 'We controleren nog of je geen robot bent. Probeer het over een paar seconden opnieuw.',
  TURNSTILE_UNAVAILABLE: 'De beveiligingscontrole kon niet laden. Zet een eventuele adblocker even uit en herlaad de pagina.',
  TURNSTILE_FAILED: 'De beveiligingscontrole is mislukt. Probeer opnieuw.',
  TOO_MANY_ORDERS: 'Er zijn net veel bestellingen geplaatst vanaf dit adres. Probeer het over een uur opnieuw of neem contact met ons op.',
  PRODUCT_UNAVAILABLE: 'Een van je producten is niet meer beschikbaar. We hebben de lijst vernieuwd; kijk je bestelling na.',
  INVALID_ITEMS: 'Er ging iets mis met je bestelling. Herlaad de pagina en probeer opnieuw.',
  INVALID_BODY: 'Er ging iets mis met je bestelling. Herlaad de pagina en probeer opnieuw.',
  // The order may have been saved before the connection dropped.
  REQUEST_FAILED: 'We kregen geen antwoord van de server. Misschien is je bestelling toch geplaatst: neem even contact met ons op voor je opnieuw bestelt.',
  DEFAULT: 'Bestellen is mislukt. Probeer het later opnieuw of neem contact met ons op.',
};

/** Field order on the page, for focusing the first error. */
export const FIELD_ORDER = ['cart', 'delivery', 'street', 'postcode', 'city', 'customerName', 'customerEmail', 'customerPhone', 'note', 'ageConfirmed'];

async function loadShop() {
  const [products, rates] = await Promise.all([
    supabase
      .from('products')
      .select('id, slug, name, description, volume_ml, abv, price_cents, image_url')
      .eq('is_active', true)
      .order('rank', { ascending: true }),
    supabase
      .from('shipping_rates')
      .select('id, min_bottles, max_bottles, price_cents')
      .order('min_bottles', { ascending: true }),
  ]);
  if (products.error || rates.error) throw products.error || rates.error;
  return { products: products.data ?? [], rates: rates.data ?? [] };
}

export function useOrder() {
  const [shop, setShop] = useState({ products: [], rates: [], loading: true, error: null });
  const [cart, setCart] = useState({}); // productId → quantity
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // the server's answer once the order is placed
  const [turnstileToken, setTurnstileToken] = useState(null);
  const [turnstileError, setTurnstileError] = useState(null);
  const turnstileRef = useRef(null);

  const reload = useCallback(async () => {
    if (!supabase) {
      setShop({ products: [], rates: [], loading: false, error: 'NOT_CONFIGURED' });
      return;
    }
    try {
      const data = await loadShop();
      setShop({ ...data, loading: false, error: null });
      // Drop cart lines for products that disappeared.
      setCart((c) => Object.fromEntries(Object.entries(c).filter(([id]) => data.products.some((p) => String(p.id) === id))));
    } catch (err) {
      console.error('Producten laden mislukt:', err);
      setShop((s) => ({ ...s, loading: false, error: 'LOAD_FAILED' }));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const shippingAvailable = canShip(shop.rates);

  const lines = useMemo(
    () => shop.products
      .filter((p) => (cart[p.id] ?? 0) > 0)
      .map((p) => ({ product: p, quantity: cart[p.id], totalCents: p.price_cents * cart[p.id] })),
    [shop.products, cart]
  );
  const bottles = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotalCents = lines.reduce((sum, l) => sum + l.totalCents, 0);
  const shipping = bottles > 0 ? shippingCents(shop.rates, bottles, form.delivery) : 0;
  const totalCents = subtotalCents + (shipping ?? 0);

  function setQuantity(product, quantity) {
    const q = Math.max(0, Math.min(MAX_QUANTITY, quantity));
    setCart((c) => ({ ...c, [product.id]: q }));
    setErrors((e) => ({ ...e, cart: undefined, delivery: undefined }));
  }

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined, ...(name === 'delivery' ? { street: undefined, postcode: undefined, city: undefined } : {}) }));
  }

  function validate() {
    const { errors: found } = checkCustomer(form);
    if (bottles === 0) found.cart = 'EMPTY_ORDER';
    else if (form.delivery === DELIVERY.SHIP && shipping === null) found.delivery = 'NO_SHIPPING';
    return found;
  }

  async function submit() {
    setSubmitError(null);
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return { ok: false, errors: found };

    if (turnstileError) {
      setSubmitError(ERROR_MESSAGES.TURNSTILE_UNAVAILABLE);
      return { ok: false };
    }
    if (!turnstileToken) {
      setSubmitError(ERROR_MESSAGES.TURNSTILE_PENDING);
      return { ok: false };
    }

    setSubmitting(true);
    try {
      const answer = await callFunction('submit-order', null, {
        ...form,
        items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
        turnstileToken,
      });
      setResult(answer);
      return { ok: true };
    } catch (err) {
      const code = err.code;
      const field = err.body?.field;
      if (field && FIELD_MESSAGES[code]) {
        setErrors({ [field]: code });
        return { ok: false, errors: { [field]: code } };
      }
      if (code === 'PRODUCT_UNAVAILABLE') reload();
      if (code === 'NO_SHIPPING') {
        setErrors({ delivery: 'NO_SHIPPING' });
        reload();
        return { ok: false, errors: { delivery: 'NO_SHIPPING' } };
      }
      setSubmitError(ERROR_MESSAGES[code] ?? ERROR_MESSAGES.DEFAULT);
      return { ok: false };
    } finally {
      setSubmitting(false);
      // A Turnstile token is good for one submit only.
      turnstileRef.current?.reset();
    }
  }

  return {
    ...shop,
    cart,
    lines,
    bottles,
    subtotalCents,
    shippingCents: shipping,
    totalCents,
    shippingAvailable,
    form,
    setField,
    setQuantity,
    errors,
    submitError,
    submitting,
    submit,
    result,
    turnstileRef,
    setTurnstileToken,
    setTurnstileError,
  };
}
