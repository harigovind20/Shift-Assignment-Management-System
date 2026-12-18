const LABELS = { UPCOMING: 'Upcoming', IN_PROGRESS: 'In progress', COMPLETED: 'Completed' };

/** Label for a shift's time status (UPCOMING / IN_PROGRESS / COMPLETED). */
export default function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status.toLowerCase().replace('_', '-')}`}>
      <i aria-hidden="true" />{LABELS[status] ?? status}
    </span>
  );
}
