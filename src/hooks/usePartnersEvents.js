import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

/**
 * Published partners (A–Z), upcoming events (soonest first) and news (newest first).
 * RLS only lets visitors read published rows; the filters here keep the admin's own
 * view of this page the same as a visitor's.
 */
export function usePartnersEvents() {
  const [state, setState] = useState({ partners: [], events: [], news: [], loading: true, error: null, partnersError: null });

  useEffect(() => {
    if (!supabase) {
      setState({ partners: [], events: [], news: [], loading: false, error: 'NOT_CONFIGURED', partnersError: 'NOT_CONFIGURED' });
      return undefined;
    }

    let cancelled = false;
    // Events stay listed until the end of the day they start (or until ends_at).
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const since = startOfToday.toISOString();

    Promise.all([
      supabase
        .from('partners')
        .select('id, name, kind, city, website_url, logo_url')
        .eq('is_published', true)
        .order('name', { ascending: true }),
      supabase
        .from('events')
        .select('id, title, starts_at, ends_at, location, description, link_url, image_url')
        .eq('is_published', true)
        .or(`starts_at.gte.${since},ends_at.gte.${since}`)
        .order('starts_at', { ascending: true }),
      supabase
        .from('news')
        .select('id, title, body, image_url, published_at')
        .eq('is_published', true)
        .lte('published_at', new Date().toISOString())
        .order('published_at', { ascending: false })
        .limit(20),
    ]).then(([partnersResult, eventsResult, newsResult]) => {
      if (cancelled) return;
      // Partners fail on their own, so a missing partners table doesn't hide the agenda.
      const error = eventsResult.error || newsResult.error;
      if (error) console.error('Events en nieuws laden mislukt:', error);
      if (partnersResult.error) console.error('Partners laden mislukt:', partnersResult.error);
      setState({
        partners: partnersResult.data ?? [],
        events: eventsResult.data ?? [],
        news: newsResult.data ?? [],
        loading: false,
        error: error ? 'LOAD_FAILED' : null,
        partnersError: partnersResult.error ? 'LOAD_FAILED' : null,
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
