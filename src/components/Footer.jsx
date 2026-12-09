import { Link } from 'react-router-dom';
import { COMPANY, RESPONSIBLE_DRINKING } from '../lib/company';
import { NAV_LINKS } from '../lib/navigation';
import { formatIban } from '../lib/iban';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-grid">
        <div className="site-footer-brand">
          <p className="site-footer-logo">NAIN <span>Spirits</span></p>
          <p className="site-footer-drink">{RESPONSIBLE_DRINKING}</p>
        </div>

        <div role="navigation" aria-label="Footer">
          <p className="site-footer-heading">Menu</p>
          <ul className="site-footer-list">
            {NAV_LINKS.map((link) => (
              <li key={link.to}><Link to={link.to}>{link.label}</Link></li>
            ))}
          </ul>
        </div>

        <address className="site-footer-company">
          <p className="site-footer-heading">{COMPANY.legalName}</p>
          <p>{COMPANY.street}</p>
          <p>{COMPANY.postcode} {COMPANY.city}</p>
          <p>BTW {COMPANY.vat}</p>
          <p>{COMPANY.bank} {formatIban(COMPANY.iban)}</p>
        </address>
      </div>
      <div className="container site-footer-bottom">
        <p>© {new Date().getFullYear()} {COMPANY.legalName}</p>
        <Link to="/admin/login" className="site-footer-admin">Beheer</Link>
      </div>
    </footer>
  );
}
