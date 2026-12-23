import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import FormInput from '../../components/FormInput';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const DonationDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [donation, setDonation] = useState(null);
  const [history, setHistory] = useState([]);
  const [allowedNext, setAllowedNext] = useState([]);
  const [loading, setLoading] = useState(true);

  const [nextStatus, setNextStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadDonation = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/donations/${id}`);
      const d = res.data.data;
      setDonation(d.donation);
      setHistory(d.history);
      setAllowedNext(d.allowed_next_statuses || []);
      setNextStatus(d.allowed_next_statuses?.[0] || '');
      setRemarks(d.donation.coordinator_remarks || '');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load donation details.'));
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    loadDonation();
  }, [loadDonation]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!nextStatus) return;

    setUpdating(true);
    try {
      await api.patch(`/donations/${id}/status`, {
        status: nextStatus,
        coordinator_remarks: remarks,
      });
      toast.success(`Donation status updated to "${nextStatus}".`);
      await loadDonation();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update donation status.'));
    } finally {
      setUpdating(false);
    }
  };

  const backUrl =
    user?.role === 'admin'
      ? '/admin/donations'
      : user?.role === 'coordinator'
        ? '/coordinator/donations'
        : '/volunteer/donations';

  const canManage = user?.role === 'coordinator' || user?.role === 'admin';

  return (
    <DashboardLayout title="Donation Details">
      <div style={{ marginBottom: 16 }}>
        <Link to={backUrl} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} />
          Back to Donations
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading donation details..." />
      ) : !donation ? (
        <div className="empty-state">
          <h3>Donation not found</h3>
        </div>
      ) : (
        <div className="charts-grid" style={{ alignItems: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.3rem' }}>{donation.item_name}</h2>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Category: {donation.category}
                </span>
              </div>
              <StatusBadge status={donation.status} />
            </div>

            <div style={{ display: 'grid', gap: 10, marginTop: 18, fontSize: '0.92rem' }}>
              <div>
                <strong>Quantity:</strong> {donation.quantity} {donation.unit}
              </div>
              <div>
                <strong>Collection Location:</strong> {donation.collection_location}
              </div>
              <div>
                <strong>Preferred Collection Date:</strong>{' '}
                {donation.preferred_collection_date?.slice(0, 10)}
              </div>
              <div>
                <strong>Donor:</strong> {donation.donor_name} ({donation.donor_email} | {donation.donor_phone})
              </div>
              {donation.description && (
                <div>
                  <strong>Description:</strong> {donation.description}
                </div>
              )}
              {donation.coordinator_remarks && (
                <div style={{ padding: 10, background: 'var(--bg-muted)', borderRadius: 'var(--radius-sm)' }}>
                  <strong>Coordinator Remarks:</strong> {donation.coordinator_remarks}
                </div>
              )}
            </div>

            {canManage && allowedNext.length > 0 && (
              <form
                onSubmit={handleUpdateStatus}
                style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-color)' }}
              >
                <h3 style={{ marginTop: 0, fontSize: '1rem' }}>Update Collection / Distribution Status</h3>
                <FormInput
                  label="Next Status"
                  name="nextStatus"
                  as="select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  options={allowedNext}
                  required
                />
                <FormInput
                  label="Coordinator Remarks"
                  name="remarks"
                  as="textarea"
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add pickup schedule, warehouse notes, or distribution details..."
                />
                <button type="submit" className="btn btn-primary" disabled={updating}>
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </form>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Donation Status History</h3>
            {history.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No status history recorded.</p>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {history.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      display: 'flex',
                      gap: 12,
                      paddingBottom: 12,
                      borderBottom: '1px solid var(--border-color)',
                    }}
                  >
                    <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: '0.88rem' }}>
                      <div style={{ fontWeight: 600 }}>
                        {entry.previous_status ? `${entry.previous_status} → ` : ''}
                        {entry.new_status}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        By {entry.changed_by_name} ({entry.changed_by_role}) on{' '}
                        {new Date(entry.changed_at).toLocaleString()}
                      </div>
                      {entry.remarks && <div style={{ marginTop: 4 }}>{entry.remarks}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default DonationDetailsPage;
