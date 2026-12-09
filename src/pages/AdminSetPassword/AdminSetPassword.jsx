import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import '../AdminLogin/AdminAuth.css';

// Landing page for the Supabase invite and password-reset links: set the Redirect URL in
// Supabase to <site>/admin/wachtwoord. The link signs the user in; they choose a password here.
export default function AdminSetPassword() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Je wachtwoord moet minstens 8 tekens lang zijn.');
      return;
    }
    if (password !== confirmPassword) {
      setError('De wachtwoorden komen niet overeen.');
      return;
    }

    setSubmitting(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError('Er ging iets mis. Vraag een nieuwe uitnodiging aan.');
      setSubmitting(false);
      return;
    }
    navigate('/admin', { replace: true });
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <Link to="/" className="auth-brand">NAIN Spirits</Link>
        <div className="card auth-card">
          <div>
            <p className="kicker">Welkom</p>
            <h1 className="page-title">Wachtwoord instellen</h1>
          </div>

          {loading ? (
            <p className="muted">Bezig met controleren…</p>
          ) : !session ? (
            <p className="notice">Deze link is ongeldig of verlopen. Vraag een nieuwe uitnodiging aan.</p>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="field">
                <label className="field-label" htmlFor="new-password">Nieuw wachtwoord</label>
                <input
                  id="new-password"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <p className="field-hint">Minstens 8 tekens.</p>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="confirm-password">Bevestig wachtwoord</label>
                <input
                  id="confirm-password"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              {error && <p className="notice notice-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Bezig…' : 'Wachtwoord opslaan'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
