import { useEffect, useState } from 'react';
import { assignments } from '../api/endpoints.js';
import Notice from '../components/Notice.jsx';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import AssignmentTable from '../components/AssignmentTable.jsx';
import { timeStatus } from '../utils/datetime.js';

const FILTERS = { ALL: 'All shifts', UPCOMING: 'Upcoming & active', COMPLETED: 'Completed' };

/** STAFF: the shifts assigned to me (GET /api/assignments/me). The server decides who "me" is from the JWT. */
export default function MyShiftsPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    let ignore = false;
    assignments.mine()
      .then((res) => { if (!ignore) setRows(res.data); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, []);

  if (error) return <Notice type="error">{error}</Notice>;
  if (!rows) return <Loading />;

  const shown = rows.filter((a) => {
    const done = timeStatus(a.startTime, a.endTime) === 'COMPLETED';
    return filter === 'ALL' || (filter === 'COMPLETED' ? done : !done);
  });

  return (
    <section>
      <PageHeader title="My shifts" subtitle="Every shift your manager has assigned to you.">
        <div className="filters one">
          <select aria-label="Filter shifts" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {Object.entries(FILTERS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </PageHeader>
      {shown.length === 0 ? (
        <EmptyState title={rows.length === 0 ? 'No shifts yet' : 'No shifts match this filter'}>
          {rows.length === 0 ? 'When your manager assigns you a shift, it will show up here.' : 'Try another filter to see more shifts.'}
        </EmptyState>
      ) : (
        <AssignmentTable rows={shown} />
      )}
    </section>
  );
}
