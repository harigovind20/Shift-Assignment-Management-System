import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { auth } from '../api/endpoints.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Notice from '../components/Notice.jsx';
import AuthShell from '../components/AuthShell.jsx';

/**
 * Self-registration always creates a STAFF account (the backend ignores any role).
 * Managers cannot register: the manager account is created on the server from environment variables.
 * Field errors come from the backend's @Valid checks (400 + errors map).
 */
export default function RegisterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    try {
      await auth.register(form.name.trim(), form.email.trim(), form.password);
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setErrors(err.errors);                 // { password: "size must be between 8 and 72" }
      setMessage(err.message);               // "Validation failed" / "Email is already registered"
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <h1>Create a staff account</h1>
        <p className="lead">Your manager will assign shifts to this account.</p>
        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} maxLength={100} autoComplete="name" />
          {errors.name && <span className="error">{errors.name}</span>}
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
          {errors.email && <span className="error">{errors.email}</span>}
        </label>
        <label>
          Password (8–72 characters)
          <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" />
          {errors.password && <span className="error">{errors.password}</span>}
        </label>
        <Notice type="error">{message}</Notice>
        <button type="submit" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
        <p className="alt">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
