import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AdminOrders from './AdminOrders';
import AdminContent, { CONTENT_CONFIG } from './AdminContent';
import './Admin.css';

const TABS = [
  { key: 'bestellingen', label: 'Bestellingen' },
  { key: 'evenementen', label: 'Evenementen' },
  { key: 'nieuws', label: 'Nieuws' },
  { key: 'partners', label: 'Partners' },
];

export default function Admin() {
  const { session, signOut } = useAuth();
  const [params] = useSearchParams();
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'bestellingen';

  return (
    <div className="admin">
      <a className="skip-link" href="#main">Naar de inhoud</a>
      <header className="admin-bar">
        <div className="container admin-bar-inner">
          <Link to="/" className="admin-brand">
            NAIN Spirits <span className="admin-brand-sub">Beheer</span>
          </Link>
          <div className="admin-user">
            <span className="admin-user-email muted">{session?.user?.email}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={signOut}>Afmelden</button>
          </div>
        </div>
      </header>

      <main id="main" className="container admin-main">
        <div role="navigation" aria-label="Beheeronderdelen" className="admin-tabs">
          {TABS.map((t) => (
            <Link
              key={t.key}
              to={`?tab=${t.key}`}
              className="admin-tab"
              aria-current={t.key === tab ? 'page' : undefined}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {tab === 'bestellingen' && <AdminOrders />}
        {tab === 'evenementen' && <AdminContent key="events" config={CONTENT_CONFIG.events} />}
        {tab === 'nieuws' && <AdminContent key="news" config={CONTENT_CONFIG.news} />}
        {tab === 'partners' && <AdminContent key="partners" config={CONTENT_CONFIG.partners} />}
      </main>
    </div>
  );
}
