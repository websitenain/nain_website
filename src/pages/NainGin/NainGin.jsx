import { Link } from 'react-router-dom';
import { NAIN_GIN } from '../../lib/content';
import './NainGin.css';

export default function NainGin() {
  const { bestServe, gallery } = NAIN_GIN;

  return (
    <div className="page container">
      <header className="page-header">
        <p className="kicker">De gin</p>
        <h1 className="page-title">{NAIN_GIN.title}</h1>
        <p className="lead">{NAIN_GIN.intro}</p>
      </header>

      <section className="gin-section" aria-labelledby="gin-ingredients">
        <h2 id="gin-ingredients" className="section-title">Ingrediënten</h2>
        <ul className="gin-ingredients">
          {NAIN_GIN.ingredients.map((item) => (
            <li key={item.name} className="card gin-ingredient">
              <h3 className="gin-ingredient-name">{item.name}</h3>
              <p className="muted">{item.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="gin-section gin-serve" aria-labelledby="gin-serve">
        <img
          className="photo gin-serve-photo"
          src={bestServe.photo.src}
          alt={bestServe.photo.alt}
          loading="lazy"
        />
        <div className="gin-serve-body">
          <h2 id="gin-serve" className="section-title">{bestServe.title}</h2>
          <p className="kicker">{bestServe.summary}</p>
          <dl className="gin-serve-list">
            {bestServe.items.map((item) => (
              <div key={item.label} className="gin-serve-row">
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          <ol className="gin-serve-steps">
            {bestServe.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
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
