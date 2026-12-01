import { Link } from 'react-router-dom';
import { NAIN_GIN } from '../../lib/content';
import './NainGin.css';

export default function NainGin() {
  const { bestServe } = NAIN_GIN;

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
        {/* FOTO: best serve */}
        <img
          className="photo gin-serve-photo"
          src="https://placehold.co/900x1100?text=Best+Serve"
          alt="NAIN Gin geserveerd als gin-tonic"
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
    </div>
  );
}
