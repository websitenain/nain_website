import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV_LINKS } from '../lib/navigation';
import './Nav.css';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-nav">
      <div className="container site-nav-inner">
        <Link to="/" className="site-nav-brand">NAIN <span>Gin</span></Link>

        <button
          type="button"
          className="site-nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="visually-hidden">{open ? 'Menu sluiten' : 'Menu openen'}</span>
          <span className="site-nav-toggle-bar site-nav-toggle-bar-top" aria-hidden="true" />
          <span className="site-nav-toggle-bar site-nav-toggle-bar-bottom" aria-hidden="true" />
        </button>

        <ul id="site-nav-menu" className="site-nav-menu" data-open={open}>
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} className="site-nav-link">{link.label}</NavLink>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
