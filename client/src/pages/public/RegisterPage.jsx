import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import FormInput from '../../components/FormInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ full_name: '', email: '', password: '', phone: '', address: '', skills: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password.length < 8) return setError('Password must be at least 8 characters long.');
    setSubmitting(true);
    try {
      await register(form);
      toast.success('Welcome to CareBridge! Your volunteer account is ready.');
      navigate('/volunteer/dashboard', { replace: true });
    } catch (err) {
      const message = getErrorMessage(err, 'Registration failed.');
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return <div><PublicNavbar /><div className="auth-wrapper"><div className="auth-card" style={{ maxWidth: 560 }}>
    <h1 style={{ margin: '0 0 6px', fontSize: '1.5rem' }}>Create your volunteer account</h1>
    <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)' }}>Join opportunities and make in-kind donation pledges.</p>
    {error && <div className="form-error" style={{ padding: 10, background: 'var(--danger-light)', borderRadius: 'var(--radius-sm)', marginBottom: 16 }}>{error}</div>}
    <form onSubmit={submit}>
      <div className="form-row"><FormInput label="Full Name" name="full_name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /><FormInput label="Phone Number" name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></div>
      <FormInput label="Email Address" name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <FormInput label="Password" name="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" required />
      <FormInput label="Address" name="address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
      <FormInput label="Skills (optional)" name="skills" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="e.g. First aid, teaching" />
      <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}><UserPlus size={16} />{submitting ? 'Creating account...' : 'Create Volunteer Account'}</button>
    </form>
    <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign in</Link></p>
  </div></div></div>;
};

export default RegisterPage;
