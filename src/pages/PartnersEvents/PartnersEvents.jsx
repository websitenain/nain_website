import { usePartnersEvents } from '../../hooks/usePartnersEvents';
import { PARTNERS_EVENTS } from '../../lib/content';
import { formatDate, formatEventDate } from '../../lib/dates';
import './PartnersEvents.css';

function PartnerCard({ partner }) {
  const meta = [partner.kind, partner.city].filter(Boolean).join(' · ');
  const content = (
    <>
      <span className="pe-partner-logo">
        {partner.logo_url
          ? <img src={partner.logo_url} alt="" loading="lazy" />
          : <span className="pe-partner-initials" aria-hidden="true">{partner.name}</span>}
      </span>
      <span className="pe-partner-name">{partner.name}</span>
      {meta && <span className="pe-partner-meta muted">{meta}</span>}
    </>
  );

  return (
    <li className="pe-partner">
      {partner.website_url ? (
        <a className="card pe-partner-card" href={partner.website_url} target="_blank" rel="noreferrer">
          {content}
        </a>
      ) : (
        <div className="card pe-partner-card">{content}</div>
      )}
    </li>
  );
}

function EventCard({ event }) {
  return (
    <li className="card pe-event">
      {event.image_url && <img className="photo pe-image" src={event.image_url} alt="" loading="lazy" />}
      <div className="pe-body">
        <p className="kicker">
          <time dateTime={event.starts_at}>{formatEventDate(event.starts_at)}</time>
        </p>
        <h3 className="pe-title">{event.title}</h3>
        {event.location && <p className="muted">{event.location}</p>}
        {event.description && <p className="pe-text">{event.description}</p>}
        {event.link_url && (
          <a className="pe-link" href={event.link_url} target="_blank" rel="noreferrer">Meer info</a>
        )}
      </div>
    </li>
  );
}

function NewsItem({ item }) {
  return (
    <li className="pe-news">
      {item.image_url && <img className="photo pe-image" src={item.image_url} alt="" loading="lazy" />}
      <div className="pe-body">
        <p className="kicker"><time dateTime={item.published_at}>{formatDate(item.published_at)}</time></p>
        <h3 className="pe-title">{item.title}</h3>
        <p className="pe-text">{item.body}</p>
      </div>
    </li>
  );
}

export default function PartnersEvents() {
  const { partners, events, news, loading, error, partnersError } = usePartnersEvents();
  const { partners: copy } = PARTNERS_EVENTS;

  return (
    <div className="page container">
      <header className="page-header">
        <p className="kicker">Partners, agenda &amp; nieuws</p>
        <h1 className="page-title">{PARTNERS_EVENTS.title}</h1>
      </header>

      <ul className="pe-photos" aria-label="Foto's van onze stand">
        {PARTNERS_EVENTS.photos.map((photo) => (
          <li key={photo.src} className="pe-photo">
            <img className="photo" src={photo.src} alt={photo.alt} loading="lazy" />
          </li>
        ))}
      </ul>

      <section className="pe-section" aria-labelledby="pe-partners" aria-busy={loading}>
        <h2 id="pe-partners" className="section-title">{copy.title}</h2>
        {!loading && (partners.length === 0 || partnersError) ? (
          <p className="muted">{copy.empty}</p>
        ) : (
          <>
            <p className="pe-section-intro">{copy.intro}</p>
            <ul className="pe-partners">
              {partners.map((partner) => <PartnerCard key={partner.id} partner={partner} />)}
            </ul>
          </>
        )}
      </section>

      {error && <p className="notice notice-error pe-section">De agenda en het nieuws konden niet geladen worden. Probeer het later opnieuw.</p>}

      <section className="pe-section" aria-labelledby="pe-events" aria-busy={loading}>
        <h2 id="pe-events" className="section-title">Evenementen</h2>
        {!loading && events.length === 0 && (
          <p className="muted">Er staan momenteel geen evenementen gepland. Kom binnenkort terug!</p>
        )}
        <ul className="pe-list">
          {events.map((event) => <EventCard key={event.id} event={event} />)}
        </ul>
      </section>

      <section className="pe-section" aria-labelledby="pe-news" aria-busy={loading}>
        <h2 id="pe-news" className="section-title">Nieuws</h2>
        {!loading && news.length === 0 && <p className="muted">Nog geen nieuws.</p>}
        <ul className="pe-list">
          {news.map((item) => <NewsItem key={item.id} item={item} />)}
        </ul>
      </section>
    </div>
  );
}
