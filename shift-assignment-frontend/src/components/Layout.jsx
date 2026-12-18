import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { BrandMark, IconCalendar, IconClock, IconHome, IconList, IconLogout, IconUserPlus } from './Icons.jsx';

const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';

/** The frame around every page after login: sidebar (top bar on phones) + <Outlet /> for the page. */
export default function Layout() {
  const { user, logout } = useAuth();
  const isManager = user.role === 'MANAGER';

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><BrandMark /><strong>Shift Assignment</strong></div>
        <nav aria-label="Main">
          <NavLink to="/" end><IconHome />Dashboard</NavLink>
          {isManager ? (
            <>
              <NavLink to="/shifts"><IconCalendar />Shifts</NavLink>
              <NavLink to="/assign"><IconUserPlus />Assign shift</NavLink>
              <NavLink to="/assignments"><IconList />All assignments</NavLink>
            </>
          ) : (
            <NavLink to="/my-shifts"><IconClock />My shifts</NavLink>
          )}
        </nav>
        <div className="who">
          <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
          <span className="who-text">
            <strong>{user.name}</strong>
            <small>{isManager ? 'Manager' : 'Staff'}</small>
          </span>
          <button type="button" className="icon-btn" onClick={logout} aria-label="Log out" title="Log out"><IconLogout /></button>
        </div>
      </aside>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
