import { Link } from 'react-router-dom';
import { HOME } from '../../lib/content';
import './Home.css';

export default function Home() {
  return (
    <section className="home-hero">
      <img
        className="home-hero-photo"
        src={HOME.photo.src}
        srcSet={HOME.photo.srcSet}
        sizes="100vw"
        alt={HOME.photo.alt}
        fetchpriority="high"
      />
      <div className="home-hero-shade" aria-hidden="true" />
      <div className="container home-hero-content">
        <p className="kicker home-hero-kicker">{HOME.kicker}</p>
        <h1 className="home-hero-title">{HOME.title}</h1>
        <p className="home-hero-intro">{HOME.intro}</p>
        <div className="home-hero-actions">
          <Link to="/bestellen" className="btn btn-primary">Bestellen</Link>
          <Link to="/nain-gin" className="btn btn-secondary home-hero-secondary">Ontdek de gin</Link>
        </div>
      </div>
    </section>
  );
}
