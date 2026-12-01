import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page container">
      <header className="page-header">
        <p className="kicker">404</p>
        <h1 className="page-title">Deze pagina bestaat niet</h1>
        <p className="lead">Misschien is de link verouderd.</p>
      </header>
      <Link to="/" className="btn btn-primary">Naar de startpagina</Link>
    </div>
  );
}
