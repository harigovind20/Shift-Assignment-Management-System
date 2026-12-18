import { useCallback, useEffect, useState } from 'react';
import { shifts } from '../api/endpoints.js';
import Notice from '../components/Notice.jsx';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import TimeBar from '../components/TimeBar.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDateTime, formatDuration, timeStatus, toApiInstant, toInputValue } from '../utils/datetime.js';

const EMPTY = { title: '', startTime: '', endTime: '' };

/**
 * MANAGER: create, edit and delete shifts.
 * A shift that is assigned to staff cannot be edited or deleted (the backend answers 409);
 * the buttons are disabled using assignmentCount from the API, and a 409 is still shown if it happens.
 */
export default function ShiftsPage() {
  const [list, setList] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => (
    shifts.list()
      .then((res) => setList(res.data))
      .catch((err) => setMessage({ type: 'error', text: err.message }))
  ), []);

  useEffect(() => { load(); }, [load]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function startEdit(shift) {
    setEditingId(shift.id);
    setForm({ title: shift.title, startTime: toInputValue(shift.startTime), endTime: toInputValue(shift.endTime) });
    setErrors({});
    setMessage({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function reset() {
    setEditingId(null);
    setForm(EMPTY);
    setErrors({});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage({ type: '', text: '' });
    const body = { title: form.title.trim(), startTime: toApiInstant(form.startTime), endTime: toApiInstant(form.endTime) };
    try {
      if (editingId) {
        await shifts.update(editingId, body);
        setMessage({ type: 'success', text: 'Shift updated.' });
      } else {
        await shifts.create(body);
        setMessage({ type: 'success', text: 'Shift created.' });
      }
      reset();
    } catch (err) {
      setErrors(err.errors);                              // { title: "must not be blank" }
      setMessage({ type: 'error', text: err.message });   // "endTime must be after startTime", 409 ...
    } finally {
      setBusy(false);
      load();                                             // always show the real database state
    }
  }

  async function handleDelete(shift) {
    if (!window.confirm(`Delete the shift "${shift.title}"?`)) return;
    setMessage({ type: '', text: '' });
    try {
      await shifts.remove(shift.id);
      setMessage({ type: 'success', text: `Shift "${shift.title}" deleted.` });
      if (editingId === shift.id) reset();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });   // 409: assigned to staff
    } finally {
      load();
    }
  }

  return (
    <section>
      <PageHeader title="Shifts" subtitle="Create the shifts you need, then assign them to staff." />

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <h2>{editingId ? 'Edit shift' : 'Create a shift'}</h2>
        <label>Title
          <input name="title" value={form.title} onChange={handleChange} maxLength={100} placeholder="e.g. Morning shift" />
          {errors.title && <span className="error">{errors.title}</span>}
        </label>
        <div className="two-cols">
          <label>Start
            <input name="startTime" type="datetime-local" value={form.startTime} onChange={handleChange} />
            {errors.startTime && <span className="error">{errors.startTime}</span>}
          </label>
          <label>End
            <input name="endTime" type="datetime-local" value={form.endTime} onChange={handleChange} />
            {errors.endTime && <span className="error">{errors.endTime}</span>}
          </label>
        </div>
        <Notice type={message.type || 'info'}>{message.text}</Notice>
        <div className="button-row">
          <button type="submit" disabled={busy}>{editingId ? 'Save changes' : 'Create shift'}</button>
          {editingId && <button type="button" className="secondary" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <h2>All shifts</h2>
      {!list ? (
        <Loading />
      ) : list.length === 0 ? (
        <EmptyState title="No shifts yet">Use the form above to create your first shift.</EmptyState>
      ) : (
        <div className="table-wrap">
        <table className="responsive">
          <thead>
            <tr><th>Title</th><th>Start</th><th>End</th><th>Time of day</th><th>Status</th><th>Assigned to</th><th><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {list.map((s) => {
              const locked = s.assignmentCount > 0;
              return (
                <tr key={s.id}>
                  <td className="cell-title">{s.title}</td>
                  <td data-label="Start">{formatDateTime(s.startTime)}</td>
                  <td data-label="End">{formatDateTime(s.endTime)}</td>
                  <td data-label="Time of day" className="cell-bar">
                    <TimeBar start={s.startTime} end={s.endTime} status={timeStatus(s.startTime, s.endTime)} />
                    <small>{formatDuration(s.startTime, s.endTime)}</small>
                  </td>
                  <td data-label="Status"><StatusBadge status={timeStatus(s.startTime, s.endTime)} /></td>
                  <td data-label="Assigned to">{locked ? `${s.assignmentCount} staff` : 'No one yet'}</td>
                  <td className="cell-actions"><div className="row-actions">
                    <button type="button" className="secondary small" disabled={locked}
                      title={locked ? 'Remove its assignments first' : ''} onClick={() => startEdit(s)}>Edit</button>
                    <button type="button" className="danger small" disabled={locked}
                      title={locked ? 'Remove its assignments first' : ''} onClick={() => handleDelete(s)}>Delete</button>
                  </div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      )}
    </section>
  );
}
