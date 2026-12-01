import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const ORDER_COLUMNS = [
  'id', 'created_at', 'customer_name', 'customer_email', 'customer_phone',
  'delivery', 'street', 'postcode', 'city', 'note',
  'subtotal_cents', 'shipping_cents', 'total_cents', 'payment_reference',
  'status', 'status_changed_at', 'email_sent_at', 'email_error',
  'order_lines(id, product_name, unit_price_cents, quantity)',
].join(', ');

// A small shop: the last 500 orders are loaded at once and filtered in the browser.
const LIMIT = 500;

/** Orders for the admin. Reads and status updates go through RLS (admin role). */
export function useOrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: loadError } = await supabase
      .from('orders')
      .select(ORDER_COLUMNS)
      .order('created_at', { ascending: false })
      .order('id', { referencedTable: 'order_lines', ascending: true })
      .limit(LIMIT);
    if (loadError) {
      console.error('Bestellingen laden mislukt:', loadError);
      setError('De bestellingen konden niet geladen worden.');
    } else {
      setOrders(data ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /** Returns null on success, or an error message. */
  const updateStatus = useCallback(async (id, status) => {
    const { data, error: updateError } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select('status, status_changed_at')
      .single();
    if (updateError) {
      console.error('Status wijzigen mislukt:', updateError);
      return 'De status kon niet gewijzigd worden.';
    }
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...data } : o)));
    return null;
  }, []);

  return { orders, loading, error, reload: load, updateStatus };
}
