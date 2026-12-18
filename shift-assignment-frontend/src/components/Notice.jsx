/** One place for success / error messages. type: "error" | "success" | "info" */
export default function Notice({ type = 'info', children }) {
  if (!children) return null;
  return (
    <p className={`notice notice-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
