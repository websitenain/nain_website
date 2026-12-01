import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined);
  const [role, setRole] = useState(undefined);

  async function fetchRole(userId) {
    if (!userId || !supabase) {
      setRole(null);
      return;
    }
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();
    setRole(data?.role ?? null);
  }

  useEffect(() => {
    // Without the Supabase env vars the public pages still work; logins just don't.
    if (!supabase) {
      setSession(null);
      setRole(null);
      return undefined;
    }

    supabase.auth.getSession().then(({ data }) => {
      const s = data.session ?? null;
      setSession(s);
      fetchRole(s?.user?.id ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, newSession) => {
      const s = newSession ?? null;
      setSession(s);
      fetchRole(s?.user?.id ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = () => supabase?.auth.signOut();

  return (
    <AuthContext.Provider value={{
      session,
      role: role ?? null,
      loading: session === undefined || role === undefined,
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
