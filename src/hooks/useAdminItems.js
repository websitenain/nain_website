import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Create / read / update / delete for a simple admin-managed table (events, news, partners).
 * RLS allows these only for the admin role.
 */
export function useAdminItems({ table, columns, orderBy, ascending = false }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: loadError } = await supabase
      .from(table)
      .select(columns)
      .order(orderBy, { ascending })
      .limit(200);
    if (loadError) {
      console.error(`${table} laden mislukt:`, loadError);
      setError('De lijst kon niet geladen worden.');
    } else {
      setItems(data ?? []);
    }
    setLoading(false);
  }, [table, columns, orderBy, ascending]);

  useEffect(() => {
    load();
  }, [load]);

  /** Inserts when `id` is null, otherwise updates. Returns null on success, or an error message. */
  const save = useCallback(async (id, values) => {
    const query = id == null
      ? supabase.from(table).insert(values)
      : supabase.from(table).update(values).eq('id', id);
    const { error: saveError } = await query;
    if (saveError) {
      console.error(`${table} opslaan mislukt:`, saveError);
      return 'Opslaan is mislukt. Controleer de velden en probeer opnieuw.';
    }
    await load();
    return null;
  }, [table, load]);

  const remove = useCallback(async (id) => {
    const { error: deleteError } = await supabase.from(table).delete().eq('id', id);
    if (deleteError) {
      console.error(`${table} verwijderen mislukt:`, deleteError);
      return 'Verwijderen is mislukt.';
    }
    setItems((list) => list.filter((item) => item.id !== id));
    return null;
  }, [table]);

  return { items, loading, error, save, remove, reload: load };
}
