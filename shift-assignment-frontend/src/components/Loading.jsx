export default function Loading() {
  return (
    <div className="loading" role="status" aria-label="Loading">
      <span className="skeleton skeleton-title" />
      <span className="skeleton" />
      <span className="skeleton" />
      <span className="skeleton skeleton-short" />
    </div>
  );
}
