import { IconInbox } from './Icons.jsx';

/** Shown instead of an empty table: say what is missing and what to do next. */
export default function EmptyState({ title, children }) {
  return (
    <div className="empty">
      <IconInbox />
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  );
}
