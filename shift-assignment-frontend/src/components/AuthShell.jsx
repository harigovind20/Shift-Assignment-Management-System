import { BrandMark } from './Icons.jsx';

const ROWS = [
  { name: 'Morning', l: 12, w: 30, tone: 'upcoming' },
  { name: 'Midday', l: 34, w: 30, tone: 'in-progress' },
  { name: 'Evening', l: 58, w: 32, tone: 'upcoming' },
  { name: 'Night', l: 72, w: 26, tone: 'completed' },
];

/** Split-screen frame for sign in / register: a rota picture on the left, the form on the right. */
export default function AuthShell({ children }) {
  return (
    <main className="auth">
      <aside className="auth-art" aria-hidden="true">
        <div className="auth-brand"><BrandMark size={34} /><span>Shift Assignment</span></div>
        <div className="auth-copy">
          <h2>Every shift covered, nobody double-booked.</h2>
          <p>Managers plan the rota. Staff see exactly when they work.</p>
        </div>
        <div className="auth-rota">
          {ROWS.map((r) => (
            <div className="auth-rota-row" key={r.name}>
              <span>{r.name}</span>
              <div><i className={`tone-${r.tone}`} style={{ left: `${r.l}%`, width: `${r.w}%` }} /></div>
            </div>
          ))}
        </div>
      </aside>
      <section className="auth-panel">{children}</section>
    </main>
  );
}
