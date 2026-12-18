import { formatDuration, formatTime, timeStatus } from '../utils/datetime.js';
import StatusBadge from './StatusBadge.jsx';
import TimeBar from './TimeBar.jsx';

const day = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

/**
 * A table of assignments (AssignmentResponseDto).
 *  showStaff -> adds the staff column (manager views)
 *  onRemove  -> adds an Unassign button (manager views); busyId disables the row being removed
 * On phones every row turns into a card (data-label is shown before each value).
 */
export default function AssignmentTable({ rows, showStaff = false, onRemove, busyId }) {
  return (
    <div className="table-wrap">
      <table className="responsive">
        <thead>
          <tr>
            <th>Shift</th>
            {showStaff && <th>Staff</th>}
            <th>When</th>
            <th>Time of day</th>
            <th>Status</th>
            {onRemove && <th><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => {
            const status = timeStatus(a.startTime, a.endTime);
            return (
              <tr key={a.id}>
                <td className="cell-title">{a.shiftTitle ?? '(deleted shift)'}</td>
                {showStaff && <td data-label="Staff">{a.staffName ?? '(unknown)'}</td>}
                <td data-label="When">
                  <div>
                    <span className="when-day">{day.format(new Date(a.startTime))}</span>
                    <span className="when-time">{formatTime(a.startTime)} – {formatTime(a.endTime)}</span>
                  </div>
                </td>
                <td data-label="Time of day" className="cell-bar">
                  <TimeBar start={a.startTime} end={a.endTime} status={status} />
                  <small>{formatDuration(a.startTime, a.endTime)}</small>
                </td>
                <td data-label="Status"><StatusBadge status={status} /></td>
                {onRemove && (
                  <td className="cell-actions">
                    <button type="button" className="danger small" disabled={busyId === a.id} onClick={() => onRemove(a)}>
                      Unassign
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
