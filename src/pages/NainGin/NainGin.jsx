import { Link } from 'react-router-dom';
import { NAIN_GIN } from '../../lib/content';
import './NainGin.css';

export default function NainGin() {
  const { botanicals, perfectServe, gallery } = NAIN_GIN;

  return (
    <div className="page container">
      <div className="gin-intro">
        <header className="page-header gin-header">
          <p className="kicker">De gin</p>
          <h1 className="page-title">{NAIN_GIN.title}</h1>
          <p className="lead">{NAIN_GIN.intro}</p>
        </header>
        <figure className="gin-intro-photo">
          <img className="photo" src={NAIN_GIN.photo.src} alt={NAIN_GIN.photo.alt} />
        </figure>
      </div>

      <section className="gin-section" aria-labelledby="gin-botanicals">
        <h2 id="gin-botanicals" className="section-title">{botanicals.title}</h2>
        <ul className="gin-botanicals">
          {botanicals.items.map((name) => (
            <li key={name} className="gin-botanical">{name}</li>
          ))}
        </ul>
      </section>

      <section className="gin-section gin-serve" aria-labelledby="gin-serve">
        <img
          className="photo gin-serve-photo"
          src={perfectServe.photo.src}
          alt={perfectServe.photo.alt}
          loading="lazy"
        />
        <div className="gin-serve-body">
          <h2 id="gin-serve" className="section-title">{perfectServe.title}</h2>
          <dl className="gin-serve-list">
            {perfectServe.items.map((item) => (
              <div key={item.label} className="gin-serve-row">
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="notice gin-serve-alt">{perfectServe.alternative}</p>
          <Link to="/bestellen" className="btn btn-primary">Bestel NAIN Gin</Link>
        </div>
      </section>

      <section className="gin-section" aria-labelledby="gin-gallery">
        <h2 id="gin-gallery" className="section-title">{gallery.title}</h2>
        <ul className="gin-gallery">
          {gallery.photos.map((photo) => (
            <li key={photo.src} className="gin-gallery-item">
              <img className="photo" src={photo.src} alt={photo.alt} loading="lazy" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
