import { COMPANY } from '../../lib/company';
import { formatIban } from '../../lib/iban';
import './Contact.css';

export default function Contact() {
  return (
    <div className="page container">
      <header className="page-header">
        <p className="kicker">Contact</p>
        <h1 className="page-title">Neem contact op</h1>
        <p className="lead">Vragen over NAIN Gin, een bestelling of een evenement? Bel of mail ons gerust.</p>
      </header>

      <div className="contact-grid">
        <section className="card contact-card" aria-labelledby="contact-mail">
          <h2 id="contact-mail" className="contact-heading">E-mail</h2>
          {COMPANY.email
            ? <a className="contact-big" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            : <p className="contact-big muted">Volgt binnenkort</p>}
        </section>

        {COMPANY.people.map((person) => (
          <section key={person.name} className="card contact-card" aria-labelledby={`contact-${person.name}`}>
            <h2 id={`contact-${person.name}`} className="contact-heading">{person.name}</h2>
            <a className="contact-big" href={`tel:${person.tel}`}>{person.phone}</a>
          </section>
        ))}
      </div>

      <section className="contact-company" aria-labelledby="contact-company">
        <h2 id="contact-company" className="section-title">Gegevens</h2>
        <address className="contact-address">
          <strong>{COMPANY.legalName}</strong><br />
          {COMPANY.street}<br />
          {COMPANY.postcode} {COMPANY.city}<br />
          BTW {COMPANY.vat}<br />
          Rekening {COMPANY.bank} {formatIban(COMPANY.iban)}
        </address>
      </section>
    </div>
  );
}
