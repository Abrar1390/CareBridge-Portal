import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import FormInput from '../../components/FormInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { getDashboardPathForRole } from '../../components/ProtectedRoute';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(form.email, form.password);
      toast.success(`Welcome back, ${loggedUser.full_name}!`);
      navigate(getDashboardPathForRole(loggedUser.role), { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid email or password.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PublicNavbar />
      <div className="auth-wrapper">
        <div className="auth-card">
          <h1 style={{ margin: '0 0 6px', fontSize: '1.4rem' }}>Sign In to Your Account</h1>
          <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Access your volunteer, coordinator, or administrator dashboard.
          </p>

          {error && (
            <div
              style={{
                background: 'var(--danger-light)',
                color: '#991b1b',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
            <FormInput
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              <LogIn size={16} />
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>New here? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>Create a volunteer account</Link></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
