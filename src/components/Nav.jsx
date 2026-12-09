import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV_LINKS } from '../lib/navigation';
import './Nav.css';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  // On the homepage the bar is see-through over the photo, until the page scrolls.
  const overlay = pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  // Close the mobile menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!overlay) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className="site-nav"
      data-overlay={overlay || undefined}
      data-solid={overlay && (scrolled || open) ? true : undefined}
    >
      <div className="container site-nav-inner">
        <Link to="/" className="site-nav-brand">NAIN <span>Spirits</span></Link>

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
