import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assignments, shifts, users } from '../api/endpoints.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Notice from '../components/Notice.jsx';
import AssignmentTable from '../components/AssignmentTable.jsx';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';
import TimeBar from '../components/TimeBar.jsx';
import { formatDate, formatDuration, formatTime, timeStatus } from '../utils/datetime.js';

/** "/" shows a different dashboard for each role. The backend only answers the calls of the right role. */
export default function DashboardPage() {
  const { user } = useAuth();
  return user.role === 'MANAGER' ? <ManagerDashboard user={user} /> : <StaffDashboard user={user} />;
}

const firstName = (name = '') => name.split(/\s+/)[0];

/** "Starts in 3h 20m" / "Ends in 40m" for the ticket. */
function countdown(start, end) {
  const now = Date.now();
  const target = new Date(now < new Date(start).getTime() ? start : end).getTime();
  const mins = Math.max(0, Math.round((target - now) / 60000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  const text = d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
  return `${now < new Date(start).getTime() ? 'Starts in' : 'Ends in'} ${text}`;
}

/* ---------------------------------- STAFF ---------------------------------- */

function StaffDashboard({ user }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    assignments.mine()
      .then((res) => { if (!ignore) setRows(res.data); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, []);

  if (error) return <Notice type="error">{error}</Notice>;
  if (!rows) return <Loading />;

  const upcoming = rows.filter((a) => timeStatus(a.startTime, a.endTime) !== 'COMPLETED');
  const completed = rows.length - upcoming.length;
  const next = upcoming[0];   // the API sorts by start time

  return (
    <section>
      <PageHeader title={`Hi, ${firstName(user.name)}`} subtitle="Here is where your week stands." />
      <div className="stats">
        <div className="stat"><b>{rows.length}</b><span>assigned shifts</span></div>
        <div className="stat"><b>{upcoming.length}</b><span>upcoming or active</span></div>
        <div className="stat"><b>{completed}</b><span>completed</span></div>
      </div>

      {next ? (
        <div className="ticket">
          <div className="ticket-top">
            <div>
              <h2>{next.shiftTitle}</h2>
              <p className="ticket-meta">{formatDate(next.startTime)}</p>
            </div>
            <span className="countdown">{countdown(next.startTime, next.endTime)}</span>
          </div>
          <p className="ticket-time">
            {formatTime(next.startTime)} – {formatTime(next.endTime)}
            <span className="ticket-meta"> ({formatDuration(next.startTime, next.endTime)})</span>
          </p>
          <TimeBar start={next.startTime} end={next.endTime} status={timeStatus(next.startTime, next.endTime)} large />
        </div>
      ) : (
        <EmptyState title="No upcoming shifts">Your manager has not assigned you anything yet.</EmptyState>
      )}
      <p><Link to="/my-shifts">See all my shifts</Link></p>
    </section>
  );
}

/* --------------------------------- MANAGER --------------------------------- */

function ManagerDashboard({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    Promise.all([shifts.list(), users.staff(), assignments.list()])
      .then(([s, st, a]) => { if (!ignore) setData({ shifts: s.data, staff: st.data, assignments: a.data }); })
      .catch((err) => { if (!ignore) setError(err.message); });
    return () => { ignore = true; };
  }, []);

  if (error) return <Notice type="error">{error}</Notice>;
  if (!data) return <Loading />;

  const unassigned = data.shifts.filter((s) => s.assignmentCount === 0).length;
  const upcoming = data.assignments
    .filter((a) => timeStatus(a.startTime, a.endTime) !== 'COMPLETED')
    .slice(0, 5);

  return (
    <section>
      <PageHeader title={`Hi, ${firstName(user.name)}`} subtitle="Your rota at a glance.">
        <div className="actions-row">
          <Link className="link-btn secondary" to="/shifts">Create a shift</Link>
          <Link className="link-btn" to="/assign">Assign a shift</Link>
        </div>
      </PageHeader>
      <div className="stats">
        <Link className="stat" to="/shifts"><b>{data.shifts.length}</b><span>shifts</span></Link>
        <Link className={`stat${unassigned ? ' attention' : ''}`} to="/assign"><b>{unassigned}</b><span>without staff</span></Link>
        <div className="stat"><b>{data.staff.length}</b><span>staff members</span></div>
        <Link className="stat" to="/assignments"><b>{data.assignments.length}</b><span>assignments</span></Link>
      </div>

      <div className="section-head">
        <h2>Next assignments</h2>
        <Link to="/assignments">View all</Link>
      </div>
      {upcoming.length === 0 ? (
        <EmptyState title="Nothing scheduled">Create a shift, then assign it to a staff member.</EmptyState>
      ) : (
        <AssignmentTable rows={upcoming} showStaff />
      )}
    </section>
  );
}
