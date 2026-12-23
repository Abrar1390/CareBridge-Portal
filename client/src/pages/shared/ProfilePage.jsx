import { useEffect, useState } from 'react';
import { Save, UserRound } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const ProfilePage = () => {
  const { updateLocalUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api.get('/users/me').then((res) => setForm(res.data.data.user)).catch((err) => toast.error(getErrorMessage(err, 'Could not load your profile.'))); }, [toast]);
  if (!form) return <DashboardLayout title="My Profile"><LoadingSpinner message="Loading your profile..." /></DashboardLayout>;
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => { event.preventDefault(); setSaving(true); try { const res = await api.put('/users/me', form); updateLocalUser(res.data.data.user); toast.success('Profile updated successfully.'); } catch (err) { toast.error(getErrorMessage(err, 'Could not update your profile.')); } finally { setSaving(false); } };
  return <DashboardLayout title="My Profile"><div className="page-header"><div><h1>My Profile</h1><p className="page-subtitle">Keep your contact details and volunteer skills current.</p></div></div><div className="card" style={{ maxWidth: 760 }}><div className="card-header"><h2 className="card-title"><UserRound size={18} style={{ verticalAlign: 'middle', marginRight: 8 }} />Account details</h2><span className="role-chip">{form.role}</span></div><form onSubmit={submit}><div className="form-row"><FormInput label="Full Name" name="full_name" value={form.full_name} onChange={change} required /><FormInput label="Phone Number" name="phone" value={form.phone} onChange={change} required /></div><FormInput label="Email Address" name="email" value={form.email} disabled /><FormInput label="Address" name="address" value={form.address} onChange={change} required /><FormInput label="Skills" name="skills" value={form.skills || ''} onChange={change} placeholder="e.g. First aid, teaching" /><button className="btn btn-primary" type="submit" disabled={saving}><Save size={16} />{saving ? 'Saving...' : 'Save Changes'}</button></form></div></DashboardLayout>;
};

export default ProfilePage;
