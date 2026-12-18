import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="card notfound">
      <b>404</b>
      <h1>Page not found</h1>
      <p className="muted">This page does not exist or has moved.</p>
      <p style={{ marginTop: 16 }}><Link className="link-btn" to="/">Go to the dashboard</Link></p>
    </section>
  );
}
