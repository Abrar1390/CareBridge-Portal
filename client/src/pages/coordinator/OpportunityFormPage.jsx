import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const OpportunityFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    event_date: '',
    start_time: '09:00',
    end_time: '13:00',
    capacity: 10,
    required_skills: '',
    status: 'Open',
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const res = await api.get(`/opportunities/${id}`);
        const o = res.data.data.opportunity;
        setForm({
          title: o.title,
          description: o.description,
          location: o.location,
          event_date: o.event_date?.slice(0, 10) || '',
          start_time: o.start_time?.slice(0, 5) || '09:00',
          end_time: o.end_time?.slice(0, 5) || '13:00',
          capacity: o.capacity,
          required_skills: o.required_skills || '',
          status: o.status,
        });
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load opportunity.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit, toast]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, capacity: Number(form.capacity) };
      if (isEdit) {
        await api.put(`/opportunities/${id}`, payload);
        toast.success('Opportunity updated successfully.');
      } else {
        await api.post('/opportunities', payload);
        toast.success('Opportunity created successfully.');
      }
      navigate(user?.role === 'admin' ? '/admin/opportunities' : '/coordinator/opportunities');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save opportunity.'));
    } finally {
      setSaving(false);
    }
  };

  const backPath = user?.role === 'admin' ? '/admin/opportunities' : '/coordinator/opportunities';

  return (
    <DashboardLayout title={isEdit ? 'Edit Opportunity' : 'Create Opportunity'}>
      <div style={{ marginBottom: 16 }}>
        <Link to={backPath} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} />
          Back to Opportunities
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading opportunity..." />
      ) : (
        <div className="card" style={{ maxWidth: 720 }}>
          <h1 style={{ marginTop: 0, fontSize: '1.35rem' }}>
            {isEdit ? 'Edit Volunteering Opportunity' : 'Create Volunteering Opportunity'}
          </h1>
          <form onSubmit={handleSubmit}>
            <FormInput
              label="Opportunity Title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Winter Food Drive & Ration Packaging"
              required
            />

            <FormInput
              label="Description"
              name="description"
              as="textarea"
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe volunteer responsibilities, impact, and reporting instructions..."
              required
            />

            <div className="form-row">
              <FormInput
                label="Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Venue name and city"
                required
              />
              <FormInput
                label="Event Date"
                name="event_date"
                type="date"
                value={form.event_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <FormInput
                label="Start Time"
                name="start_time"
                type="time"
                value={form.start_time}
                onChange={handleChange}
                required
              />
              <FormInput
                label="End Time"
                name="end_time"
                type="time"
                value={form.end_time}
                onChange={handleChange}
                required
              />
              <FormInput
                label="Maximum Capacity"
                name="capacity"
                type="number"
                min="1"
                value={form.capacity}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <FormInput
                label="Required Skills"
                name="required_skills"
                value={form.required_skills}
                onChange={handleChange}
                placeholder="e.g., First Aid, Teaching, Packaging"
              />
              <FormInput
                label="Status"
                name="status"
                as="select"
                value={form.status}
                onChange={handleChange}
                options={['Open', 'Full', 'In Progress', 'Completed', 'Cancelled']}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving...' : isEdit ? 'Update Opportunity' : 'Publish Opportunity'}
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default OpportunityFormPage;
