import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import './AdminAuth.css';

export default function AdminLogin() {
  const { session, role, loading, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!supabase) {
      setError('Inloggen is nog niet ingesteld (Supabase ontbreekt).');
      return;
    }
    setSubmitting(true);
    setError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (authError) setError('Ongeldig e-mailadres of wachtwoord.');
    setSubmitting(false);
  }

  if (loading) return null;
  if (session && role === 'admin') return <Navigate to="/admin" replace />;

  return (
    <div className="auth-page">
      <div className="auth-box">
        <Link to="/" className="auth-brand">NAIN Spirits</Link>
        <div className="card auth-card">
          <div>
            <p className="kicker">Beheer</p>
            <h1 className="page-title">Inloggen</h1>
          </div>

          {session ? (
            <>
              <p className="notice notice-error" role="alert">Dit account heeft geen beheerrechten.</p>
              <button type="button" className="btn btn-secondary" onClick={signOut}>Afmelden</button>
            </>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="field">
                <label className="field-label" htmlFor="login-email">E-mailadres</label>
                <input
                  id="login-email"
                  className="input"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="login-password">Wachtwoord</label>
                <input
                  id="login-password"
                  className="input"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && <p className="notice notice-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Bezig…' : 'Inloggen'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
