import { MAKING_OF } from '../../lib/content';
import './MakingOf.css';

export default function MakingOf() {
  return (
    <div className="page container">
      <header className="page-header">
        <p className="kicker">Ons verhaal</p>
        <h1 className="page-title">{MAKING_OF.title}</h1>
      </header>

      <div className="making-intro">
        <div className="making-text">
          <h2 className="making-heading">{MAKING_OF.heading}</h2>
          {MAKING_OF.story.map((paragraph, i) => (
            <p key={i} className={i === 0 ? 'lead' : undefined}>{paragraph}</p>
          ))}
          <p className="making-base">{MAKING_OF.base}</p>
        </div>
        <figure className="making-team">
          <img
            className="photo"
            src={MAKING_OF.teamPhoto.src}
            srcSet={MAKING_OF.teamPhoto.srcSet}
            sizes="(min-width: 900px) 28rem, 100vw"
            alt={MAKING_OF.teamPhoto.alt}
          />
        </figure>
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
