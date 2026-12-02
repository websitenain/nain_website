import { useComingUp } from '../../hooks/useComingUp';
import { COMING_UP } from '../../lib/content';
import { formatDate, formatEventDate } from '../../lib/dates';
import './ComingUp.css';

function EventCard({ event }) {
  return (
    <li className="card cu-event">
      {event.image_url && <img className="photo cu-image" src={event.image_url} alt="" loading="lazy" />}
      <div className="cu-body">
        <p className="kicker">
          <time dateTime={event.starts_at}>{formatEventDate(event.starts_at)}</time>
        </p>
        <h3 className="cu-title">{event.title}</h3>
        {event.location && <p className="muted">{event.location}</p>}
        {event.description && <p className="cu-text">{event.description}</p>}
        {event.link_url && (
          <a className="cu-link" href={event.link_url} target="_blank" rel="noreferrer">Meer info</a>
        )}
      </div>
    </li>
  );
}

function NewsItem({ item }) {
  return (
    <li className="cu-news">
      {item.image_url && <img className="photo cu-image" src={item.image_url} alt="" loading="lazy" />}
      <div className="cu-body">
        <p className="kicker"><time dateTime={item.published_at}>{formatDate(item.published_at)}</time></p>
        <h3 className="cu-title">{item.title}</h3>
        <p className="cu-text">{item.body}</p>
      </div>
    </li>
  );
}

export default function ComingUp() {
  const { events, news, loading, error } = useComingUp();

  return (
    <div className="page container">
      <header className="page-header">
        <p className="kicker">Agenda &amp; nieuws</p>
        <h1 className="page-title">Coming Up</h1>
      </header>

      <ul className="cu-photos" aria-label="Foto's van onze stand">
        {COMING_UP.photos.map((photo) => (
          <li key={photo.src} className="cu-photo">
            <img className="photo" src={photo.src} alt={photo.alt} loading="lazy" />
          </li>
        ))}
      </ul>

      {error && <p className="notice notice-error">Het nieuws kon niet geladen worden. Probeer het later opnieuw.</p>}

      <section className="cu-section" aria-labelledby="cu-events" aria-busy={loading}>
        <h2 id="cu-events" className="section-title">Evenementen</h2>
        {!loading && events.length === 0 && (
          <p className="muted">Er staan momenteel geen evenementen gepland. Kom binnenkort terug!</p>
        )}
        <ul className="cu-list">
          {events.map((event) => <EventCard key={event.id} event={event} />)}
        </ul>
      </section>

      <section className="cu-section" aria-labelledby="cu-news" aria-busy={loading}>
        <h2 id="cu-news" className="section-title">Nieuws</h2>
        {!loading && news.length === 0 && <p className="muted">Nog geen nieuws.</p>}
        <ul className="cu-list">
          {news.map((item) => <NewsItem key={item.id} item={item} />)}
        </ul>
      </section>
    </div>
  );
}
