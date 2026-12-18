/**
 * A 24-hour strip showing where a shift sits in the day (local time).
 * A shift that runs past midnight is drawn up to midnight only.
 */
export default function TimeBar({ start, end, status, large = false }) {
  const s = new Date(start);
  const e = new Date(end);
  const startMin = s.getHours() * 60 + s.getMinutes();
  const sameDay = s.toDateString() === e.toDateString();
  const endMin = sameDay ? e.getHours() * 60 + e.getMinutes() : 1440;
  const left = (startMin / 1440) * 100;
  const width = Math.max(((endMin - startMin) / 1440) * 100, 3);
  const tone = (status ?? 'UPCOMING').toLowerCase().replace('_', '-');

  return (
    <div className={`timebar${large ? ' timebar-lg' : ''}`} role="img"
      aria-label={`Runs ${s.toLocaleTimeString([], { timeStyle: 'short' })} to ${e.toLocaleTimeString([], { timeStyle: 'short' })}`}>
      <span className="timebar-tick" style={{ left: '25%' }} />
      <span className="timebar-tick" style={{ left: '50%' }} />
      <span className="timebar-tick" style={{ left: '75%' }} />
      <span className={`timebar-fill tone-${tone}`} style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }} />
      {large && (
        <span className="timebar-scale" aria-hidden="true">
          <span>12 am</span><span>6 am</span><span>12 pm</span><span>6 pm</span><span>12 am</span>
        </span>
      )}
    </div>
  );
}
