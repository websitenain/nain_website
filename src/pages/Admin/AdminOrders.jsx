import { useMemo, useState } from 'react';
import { useOrdersAdmin } from '../../hooks/useOrdersAdmin';
import { formatEuro } from '../../lib/money';
import { formatDateTime } from '../../lib/dates';
import { ORDER_STATUSES, statusLabel } from '../../lib/orderStatus';

const bottleCount = (order) => (order.order_lines ?? []).reduce((sum, l) => sum + l.quantity, 0);

function matchesSearch(order, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  const digits = q.replace(/\D/g, '');
  return (
    String(order.id) === q.replace(/^#/, '') ||
    order.customer_name.toLowerCase().includes(q) ||
    order.customer_email.includes(q) ||
    (digits.length >= 3 && order.payment_reference.replace(/\D/g, '').includes(digits))
  );
}

function OrderDetails({ order }) {
  const lines = order.order_lines ?? [];
  return (
    <div className="admin-order-details">
      <dl className="admin-facts">
        <div><dt>E-mail</dt><dd><a href={`mailto:${order.customer_email}`}>{order.customer_email}</a></dd></div>
        <div><dt>Telefoon</dt><dd><a href={`tel:${order.customer_phone.replace(/[^\d+]/g, '')}`}>{order.customer_phone}</a></dd></div>
        <div>
          <dt>Levering</dt>
          <dd>{order.delivery === 'ship' ? `Verzenden naar ${order.street}, ${order.postcode} ${order.city}` : 'Afhalen'}</dd>
        </div>
        <div><dt>Mededeling</dt><dd className="pay-mono">{order.payment_reference}</dd></div>
        {order.status_changed_at && (
          <div><dt>Status gewijzigd</dt><dd>{formatDateTime(order.status_changed_at)}</dd></div>
        )}
        <div>
          <dt>Bevestigingsmail</dt>
          <dd>
            {order.email_sent_at
              ? `Verstuurd ${formatDateTime(order.email_sent_at)}`
              : order.email_error
                ? <span className="admin-warn">Mislukt: {order.email_error}</span>
                : 'Niet verstuurd'}
          </dd>
        </div>
      </dl>

      <table className="admin-lines">
        <caption className="visually-hidden">Bestelde producten</caption>
        <thead>
          <tr><th scope="col">Product</th><th scope="col">Aantal</th><th scope="col">Prijs</th><th scope="col">Totaal</th></tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.id}>
              <td>{l.product_name}</td>
              <td>{l.quantity}</td>
              <td>{formatEuro(l.unit_price_cents)}</td>
              <td>{formatEuro(l.unit_price_cents * l.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th scope="row" colSpan={3}>Verzending</th><td>{formatEuro(order.shipping_cents)}</td></tr>
          <tr><th scope="row" colSpan={3}>Totaal</th><td><strong>{formatEuro(order.total_cents)}</strong></td></tr>
        </tfoot>
      </table>

      {order.note && (
        <div>
          <p className="field-label">Opmerking</p>
          <p className="admin-note">{order.note}</p>
        </div>
      )}
    </div>
  );
}

function OrderCard({ order, onStatus }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const detailsId = `order-${order.id}-details`;
  const selectId = `order-${order.id}-status`;

  async function handleStatus(e) {
    const next = e.target.value;
    if (next === 'geannuleerd' && !window.confirm(`Bestelling #${order.id} annuleren?`)) return;
    setSaving(true);
    setError(await onStatus(order.id, next));
    setSaving(false);
  }

  const bottles = bottleCount(order);

  return (
    <li className="card admin-order" data-status={order.status}>
      <div className="admin-order-head">
        <div className="admin-order-summary">
          <p className="admin-order-meta muted">#{order.id} · {formatDateTime(order.created_at)}</p>
          <p className="admin-order-name">{order.customer_name}</p>
          <p className="admin-order-meta">
            {bottles} {bottles === 1 ? 'fles' : 'flessen'} · {order.delivery === 'ship' ? 'verzenden' : 'afhalen'} · <strong>{formatEuro(order.total_cents)}</strong>
          </p>
        </div>
        <div className="admin-order-actions">
          <label className="visually-hidden" htmlFor={selectId}>Status van bestelling #{order.id}</label>
          <select id={selectId} className="select admin-status" value={order.status} onChange={handleStatus} disabled={saving}>
            {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Verberg details' : 'Details'}
          </button>
        </div>
      </div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div id={detailsId} hidden={!open}>
        {open && <OrderDetails order={order} />}
      </div>
    </li>
  );
}

export default function AdminOrders() {
  const { orders, loading, error, reload, updateStatus } = useOrdersAdmin();
  const [filter, setFilter] = useState('alle');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const c = { alle: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const visible = orders.filter((o) => (filter === 'alle' || o.status === filter) && matchesSearch(o, query.trim()));

  return (
    <section aria-labelledby="admin-orders-title" className="admin-section">
      <div className="admin-section-head">
        <h1 id="admin-orders-title" className="section-title">Bestellingen</h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={reload} disabled={loading}>Vernieuwen</button>
      </div>

      <div className="admin-filters">
        <div className="field">
          <label className="field-label" htmlFor="order-filter">Status</label>
          <select id="order-filter" className="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="alle">Alle ({counts.alle})</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label} ({counts[s.value] ?? 0})</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="order-search">Zoeken</label>
          <input
            id="order-search"
            className="input"
            type="search"
            placeholder="Naam, e-mail, nummer of mededeling"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {loading && <p className="muted">Laden…</p>}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {!loading && !error && visible.length === 0 && (
        <p className="notice">
          {orders.length === 0
            ? 'Nog geen bestellingen.'
            : `Geen bestellingen gevonden${filter !== 'alle' ? ` met status "${statusLabel(filter)}"` : ''}${query ? ' voor je zoekopdracht' : ''}.`}
        </p>
      )}

      <ul className="admin-list">
        {visible.map((o) => <OrderCard key={o.id} order={o} onStatus={updateStatus} />)}
      </ul>
    </section>
  );
}
