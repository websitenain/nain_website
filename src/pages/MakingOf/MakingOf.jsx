import { MAKING_OF } from '../../lib/content';
import './MakingOf.css';

export default function MakingOf() {
  return (
    <div className="page container">
      <header className="page-header">
        <p className="kicker">Ons verhaal</p>
        <h1 className="page-title">{MAKING_OF.title}</h1>
      </header>

      <div className="making-text">
        {MAKING_OF.history.map((paragraph, i) => (
          <p key={i} className={i === 0 ? 'lead' : undefined}>{paragraph}</p>
        ))}
      </div>

      <ul className="making-photos" aria-label="Foto's">
        {MAKING_OF.photos.map((photo) => (
          <li key={photo.src} className="making-photo">
            <img className="photo" src={photo.src} alt={photo.alt} loading="lazy" />
          </li>
        ))}
      </ul>
    </div>
  );
}
