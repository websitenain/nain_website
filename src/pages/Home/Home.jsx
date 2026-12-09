import { Link } from 'react-router-dom';
import { HOME } from '../../lib/content';
import './Home.css';

export default function Home() {
  return (
    <div className="home">
      <div className="home-stage">
        {/* FOTO: sample photo in the gold-and-black style; the final one is on its way */}
        <img
          className="home-stage-photo"
          src={HOME.stage.src}
          srcSet={HOME.stage.srcSet}
          sizes="(min-width: 1672px) 1672px, 100vw"
          width="1672"
          height="941"
          alt={HOME.stage.alt}
          fetchpriority="high"
        />
      </div>

      <section className="container home-intro" aria-labelledby="home-title">
        <div className="home-intro-text">
          <h1 id="home-title" className="home-title">{HOME.title}</h1>
          <span className="home-rule" aria-hidden="true" />
          <p className="home-tagline">{HOME.tagline}</p>
          <div className="home-actions">
            <Link to="/bestellen" className="btn home-btn-gold">Bestellen</Link>
            <Link to="/nain-gin" className="btn home-btn-outline">Ontdek NAIN Gin</Link>
          </div>
        </div>

        <figure className="home-bottle">
          <img
            className="home-bottle-photo"
            src={HOME.bottle.src}
            srcSet={HOME.bottle.srcSet}
            sizes="(min-width: 900px) 26rem, 80vw"
            width="1024"
            height="1424"
            alt={HOME.bottle.alt}
            loading="lazy"
          />
        </figure>
      </section>
    </div>
  );
}
