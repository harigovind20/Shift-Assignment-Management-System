/**
 * The API sends and expects ISO-8601 instants (UTC, e.g. 2026-12-15T03:30:00Z).
 * <input type="datetime-local"> works in the browser's local time without an offset.
 * These helpers convert between the two and format times for display.
 */

const pad = (n) => String(n).padStart(2, '0');

/** API instant -> value for <input type="datetime-local"> in local time ("2026-12-15T09:00"). */
export function toInputValue(instant) {
  if (!instant) return '';
  const d = new Date(instant);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> value (local time) -> ISO instant for the API. */
export function toApiInstant(inputValue) {
  return inputValue ? new Date(inputValue).toISOString() : '';
}

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const dateOnly = new Intl.DateTimeFormat(undefined, { dateStyle: 'full' });
const timeOnly = new Intl.DateTimeFormat(undefined, { timeStyle: 'short' });

export const formatDateTime = (instant) => (instant ? dateTime.format(new Date(instant)) : '—');
export const formatDate = (instant) => (instant ? dateOnly.format(new Date(instant)) : '—');
export const formatTime = (instant) => (instant ? timeOnly.format(new Date(instant)) : '—');

/** "3h 30m" */
export function formatDuration(start, end) {
  const minutes = Math.round((new Date(end) - new Date(start)) / 60000);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h}h` : '', m ? `${m}m` : ''].filter(Boolean).join(' ') || '0m';
}

/** Display-only label computed from the clock: UPCOMING, IN PROGRESS or COMPLETED. */
export function timeStatus(start, end, now = Date.now()) {
  if (new Date(end).getTime() <= now) return 'COMPLETED';
  if (new Date(start).getTime() <= now) return 'IN_PROGRESS';
  return 'UPCOMING';
}
