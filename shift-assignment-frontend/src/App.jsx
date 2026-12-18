import { Route, Routes } from 'react-router-dom';
import RequireAuth from './auth/RequireAuth.jsx';
import Layout from './components/Layout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MyShiftsPage from './pages/MyShiftsPage.jsx';
import ShiftsPage from './pages/ShiftsPage.jsx';
import AssignShiftPage from './pages/AssignShiftPage.jsx';
import AssignmentsPage from './pages/AssignmentsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

/**
 * URL -> page. Everything inside <Layout /> needs a login; role-only pages add roles={[...]}.
 * (The backend enforces the same roles on every API call.)
 */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index element={<DashboardPage />} />
        <Route path="my-shifts" element={<RequireAuth roles={['STAFF']}><MyShiftsPage /></RequireAuth>} />
        <Route path="shifts" element={<RequireAuth roles={['MANAGER']}><ShiftsPage /></RequireAuth>} />
        <Route path="assign" element={<RequireAuth roles={['MANAGER']}><AssignShiftPage /></RequireAuth>} />
        <Route path="assignments" element={<RequireAuth roles={['MANAGER']}><AssignmentsPage /></RequireAuth>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
