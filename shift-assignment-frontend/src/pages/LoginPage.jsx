import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import Notice from '../components/Notice.jsx';
import AuthShell from '../components/AuthShell.jsx';

/** A controlled form: React state holds the input values, onSubmit sends them to the API. */
export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Logged in (now or already): go back to the page that sent us here, or to the dashboard.
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email.trim(), form.password); // sets user -> this page re-renders -> <Navigate>
    } catch (err) {
      setError(err.message);                          // "Invalid email or password"
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Sign in</h1>
        <p className="lead">See your shifts or manage the rota.</p>
        <Notice type="success">{location.state?.registered && 'Account created. Please sign in.'}</Notice>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete="current-password" required />
        </label>
        <Notice type="error">{error}</Notice>
        <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="alt">
          New staff member? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
