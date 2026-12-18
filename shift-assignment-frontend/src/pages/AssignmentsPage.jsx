import { useCallback, useEffect, useState } from 'react';
import { assignments, users } from '../api/endpoints.js';
import Notice from '../components/Notice.jsx';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import AssignmentTable from '../components/AssignmentTable.jsx';

/** MANAGER: every assignment in the database, optionally for one staff member, with an Unassign button. */
export default function AssignmentsPage() {
  const [rows, setRows] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [staffId, setStaffId] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    users.staff().then((res) => setStaffList(res.data)).catch((err) => setMessage({ type: 'error', text: err.message }));
  }, []);

  const load = useCallback((id) => (
    assignments.list(id)
      .then((res) => setRows(res.data))
      .catch((err) => setMessage({ type: 'error', text: err.message }))
  ), []);

  useEffect(() => { load(staffId); }, [staffId, load]);

  async function handleRemove(a) {
    if (!window.confirm(`Remove "${a.shiftTitle}" from ${a.staffName}?`)) return;
    setBusyId(a.id);
    setMessage({ type: '', text: '' });
    try {
      await assignments.remove(a.id);
      setMessage({ type: 'success', text: 'Assignment removed.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setBusyId(null);
      load(staffId);
    }
  }

  return (
    <section>
      <PageHeader title="All assignments" subtitle="Who is working which shift. Unassign to free a shift up.">
        <div className="filters one">
          <select aria-label="Filter by staff member" value={staffId} onChange={(e) => setStaffId(e.target.value)}>
            <option value="">All staff</option>
            {staffList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </PageHeader>
      <Notice type={message.type || 'info'}>{message.text}</Notice>
      {!rows ? (
        <Loading />
      ) : rows.length === 0 ? (
        <EmptyState title={`No assignments${staffId ? ' for this staff member' : ''} yet`}>Assign a shift to see it listed here.</EmptyState>
      ) : (
        <AssignmentTable rows={rows} showStaff onRemove={handleRemove} busyId={busyId} />
      )}
    </section>
  );
}
