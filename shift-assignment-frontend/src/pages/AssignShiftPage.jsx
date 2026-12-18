import { useCallback, useEffect, useState } from 'react';
import { assignments, shifts, users } from '../api/endpoints.js';
import Notice from '../components/Notice.jsx';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import AssignmentTable from '../components/AssignmentTable.jsx';
import { formatDateTime } from '../utils/datetime.js';

/**
 * MANAGER: assign a shift to a staff member.
 * The critical business rule (no overlapping shifts for one staff member) is enforced by the backend:
 * an overlapping assignment is answered with 409 and nothing is saved. This page shows that message
 * and the staff member's current schedule so the manager can see why.
 */
export default function AssignShiftPage() {
  const [shiftList, setShiftList] = useState(null);
  const [staffList, setStaffList] = useState(null);
  const [form, setForm] = useState({ shiftId: '', staffId: '' });
  const [schedule, setSchedule] = useState(null);       // the chosen staff member's assignments
  const [message, setMessage] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  // Load the dropdown data once.
  useEffect(() => {
    let ignore = false;
    Promise.all([shifts.list(), users.staff()])
      .then(([s, st]) => { if (!ignore) { setShiftList(s.data); setStaffList(st.data); } })
      .catch((err) => { if (!ignore) setMessage({ type: 'error', text: err.message }); });
    return () => { ignore = true; };
  }, []);

  const loadSchedule = useCallback((staffId) => {
    if (!staffId) { setSchedule(null); return Promise.resolve(); }
    return assignments.list(staffId)
      .then((res) => setSchedule(res.data))
      .catch((err) => setMessage({ type: 'error', text: err.message }));
  }, []);

  // Reload the schedule whenever another staff member is chosen.
  useEffect(() => { loadSchedule(form.staffId); }, [form.staffId, loadSchedule]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setMessage({ type: '', text: '' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage({ type: '', text: '' });
    const shift = shiftList.find((s) => s.id === form.shiftId);
    const staff = staffList.find((s) => s.id === form.staffId);
    try {
      await assignments.assign(form.shiftId, form.staffId);
      setMessage({ type: 'success', text: `"${shift.title}" assigned to ${staff.name}.` });
    } catch (err) {
      // 409 = overlap rejected; 404 = shift or staff vanished; 400 = invalid
      setMessage({ type: 'error', text: err.status === 409 ? `Assignment rejected: ${err.message}.` : err.message });
    } finally {
      setBusy(false);
      // Always show the real database state afterwards.
      shifts.list().then((res) => setShiftList(res.data)).catch(() => {});
      loadSchedule(form.staffId);
    }
  }

  if (!shiftList || !staffList) {
    return message.text ? <Notice type="error">{message.text}</Notice> : <Loading />;
  }

  return (
    <section>
      <PageHeader title="Assign a shift" subtitle="Pick a shift and a staff member. Overlapping shifts are rejected." />

      {shiftList.length === 0 || staffList.length === 0 ? (
        <EmptyState title="Nothing to assign yet">
          {shiftList.length === 0 && 'Create at least one shift first. '}
          {staffList.length === 0 && 'No staff have registered yet.'}
        </EmptyState>
      ) : (
        <form className="card form" onSubmit={handleSubmit}>
          <label>Shift
            <select name="shiftId" value={form.shiftId} onChange={handleChange} required>
              <option value="">Select a shift…</option>
              {shiftList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} · {formatDateTime(s.startTime)} → {formatDateTime(s.endTime)}
                </option>
              ))}
            </select>
          </label>
          <label>Staff member
            <select name="staffId" value={form.staffId} onChange={handleChange} required>
              <option value="">Select a staff member…</option>
              {staffList.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
            </select>
          </label>
          <Notice type={message.type || 'info'}>{message.text}</Notice>
          <button type="submit" disabled={busy || !form.shiftId || !form.staffId}>
            {busy ? 'Assigning…' : 'Assign shift'}
          </button>
        </form>
      )}

      {form.staffId && schedule && (
        <>
          <h2>Current schedule of {staffList.find((s) => s.id === form.staffId)?.name}</h2>
          {schedule.length === 0 ? (
            <EmptyState title="No shifts assigned yet">This staff member is free for any shift.</EmptyState>
          ) : (
            <AssignmentTable rows={schedule} />
          )}
        </>
      )}
    </section>
  );
}
