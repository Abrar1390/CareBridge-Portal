import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Clock, Users, UserCheck, Send } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import FormInput from '../../components/FormInput';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const OpportunityDetailsPage = ({ insideDashboard = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [motivation, setMotivation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/opportunities/${id}`);
        setOpportunity(res.data.data.opportunity);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not load opportunity details.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, toast]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/applications', {
        opportunity_id: Number(id),
        motivation,
      });
      toast.success('Your volunteer application has been submitted!');
      setMotivation('');
      navigate('/volunteer/applications');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit application.'));
    } finally {
      setSubmitting(false);
    }
  };

  const backPath = insideDashboard ? '/volunteer/opportunities' : '/opportunities';

  const content = loading ? (
    <LoadingSpinner message="Loading opportunity details..." />
  ) : !opportunity ? (
    <div className="empty-state">
      <h3>Opportunity not found</h3>
      <Link to={backPath} className="btn btn-secondary" style={{ marginTop: 12 }}>
        Back to Opportunities
      </Link>
    </div>
  ) : (
    <>
      <div style={{ marginBottom: 16 }}>
        <Link to={backPath} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} />
          Back to Opportunities
        </Link>
      </div>

      <div className="charts-grid" style={{ alignItems: 'start' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <h1 style={{ margin: 0, fontSize: '1.4rem' }}>{opportunity.title}</h1>
            <StatusBadge status={opportunity.status} />
          </div>

          <p style={{ marginTop: 14, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
            {opportunity.description}
          </p>

          <div style={{ display: 'grid', gap: 10, marginTop: 20, fontSize: '0.92rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={17} color="#16a34a" />
              <span>
                <strong>Location:</strong> {opportunity.location}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={17} color="#16a34a" />
              <span>
                <strong>Date:</strong> {opportunity.event_date?.slice(0, 10)}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={17} color="#16a34a" />
              <span>
                <strong>Time:</strong> {opportunity.start_time?.slice(0, 5)} - {opportunity.end_time?.slice(0, 5)}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={17} color="#16a34a" />
              <span>
                <strong>Capacity:</strong> {opportunity.available_seats} seats remaining (out of {opportunity.capacity})
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserCheck size={17} color="#16a34a" />
              <span>
                <strong>Coordinator:</strong> {opportunity.coordinator_name} ({opportunity.coordinator_email})
              </span>
            </div>
          </div>

          {opportunity.required_skills && (
            <div style={{ marginTop: 18, padding: 12, background: 'var(--bg-muted)', borderRadius: 'var(--radius-sm)' }}>
              <strong>Required Skills:</strong> {opportunity.required_skills}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Apply for This Opportunity</h3>
          {!isAuthenticated ? (
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Please sign in with your volunteer account to apply for this shift.
              </p>
              <Link to="/login" className="btn btn-primary">
                Sign In to Apply
              </Link>
            </div>
          ) : user?.role !== 'volunteer' ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Only volunteer accounts can submit shift applications. You are signed in as{' '}
              <strong>{user?.role}</strong>.
            </p>
          ) : opportunity.status !== 'Open' || opportunity.available_seats <= 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              This opportunity is currently <strong>{opportunity.status}</strong> and is not accepting new applications.
            </p>
          ) : (
            <form onSubmit={handleApply}>
              <FormInput
                label="Why would you like to volunteer for this event?"
                name="motivation"
                as="textarea"
                rows={4}
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                placeholder="Share your relevant experience, availability, and motivation (min 10 characters)..."
                required
              />
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={16} />
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );

  if (insideDashboard) {
    return <DashboardLayout title="Opportunity Details">{content}</DashboardLayout>;
  }

  return (
    <div>
      <PublicNavbar />
      <main className="page-content">{content}</main>
    </div>
  );
};

export default OpportunityDetailsPage;
