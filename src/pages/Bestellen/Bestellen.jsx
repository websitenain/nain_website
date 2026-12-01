import { useEffect } from 'react';
import Turnstile from '../../components/Turnstile';
import { useOrder } from '../../hooks/useOrder';
import { AgeCheck, Confirmation, CustomerFields, DeliveryChoice, focusFirstError, ProductList, Summary } from './BestellenParts';
import './Bestellen.css';

export default function Bestellen() {
  const order = useOrder();

  useEffect(() => {
    if (order.result) window.scrollTo({ top: 0 });
  }, [order.result]);

  if (order.result) {
    return (
      <div className="page container">
        <Confirmation result={order.result} />
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const outcome = await order.submit();
    if (outcome.errors) focusFirstError(outcome.errors);
  }

  const canOrder = !order.loading && !order.error && order.products.length > 0;

  return (
    <div className="page container">
      <header className="page-header">
        <p className="kicker">Webshop</p>
        <h1 className="page-title">Bestellen</h1>
        <p className="lead">Kies je flessen, haal ze gratis af of laat ze verzenden. Je betaalt via overschrijving.</p>
      </header>

      <form className="order-layout" onSubmit={handleSubmit} noValidate>
        <div className="order-main">
          <section aria-labelledby="order-products-title">
            <h2 id="order-products-title" className="section-title">Kies je gin</h2>
            <ProductList order={order} />
          </section>
          {canOrder && (
            <>
              <DeliveryChoice order={order} />
              <CustomerFields order={order} />
            </>
          )}
        </div>

        {canOrder && (
          <aside className="order-aside" aria-labelledby="order-summary-title">
            <div className="card order-summary">
              <h2 id="order-summary-title" className="section-title">Je bestelling</h2>
              <Summary order={order} />
              <AgeCheck order={order} />
              <Turnstile
                ref={order.turnstileRef}
                action="order"
                onToken={order.setTurnstileToken}
                onError={order.setTurnstileError}
              />
              {order.submitError && <p className="notice notice-error" role="alert">{order.submitError}</p>}
              <button type="submit" className="btn btn-primary order-submit" disabled={order.submitting}>
                {order.submitting ? 'Bezig…' : 'Bestelling plaatsen'}
              </button>
              <p className="field-hint">Na het plaatsen krijg je de betaalgegevens en een QR-code voor je bank-app.</p>
            </div>
          </aside>
        )}
      </form>
    </div>
  );
}
