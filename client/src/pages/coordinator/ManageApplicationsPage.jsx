import { useEffect, useState, useCallback } from 'react';
import { ClipboardList, Check, X } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import Modal from '../../components/Modal';
import FormInput from '../../components/FormInput';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const ManageApplicationsPage = () => {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '', opportunity_id: '', page: 1 });

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/opportunities', { params: { limit: 100 } })
      .then((res) => setOpportunities(res.data.data.items))
      .catch(() => {});
  }, []);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 10 };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.opportunity_id) params.opportunity_id = filters.opportunity_id;
      const res = await api.get('/applications', { params });
      setItems(res.data.data.items);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load applications.'));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const openReviewModal = (app, status) => {
    setReviewTarget(app);
    setReviewStatus(status);
    setRemarks(app.coordinator_remarks || '');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSubmitting(true);
    try {
      await api.patch(`/applications/${reviewTarget.id}/status`, {
        status: reviewStatus,
        coordinator_remarks: remarks,
      });
      toast.success(`Application ${reviewStatus.toLowerCase()} successfully.`);
      setReviewTarget(null);
      fetchApplications();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update application status.'));
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'volunteer_name',
      label: 'Volunteer',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.volunteer_name}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {r.volunteer_email} • {r.volunteer_phone}
          </div>
          {r.volunteer_skills && (
            <div style={{ fontSize: '0.76rem', color: 'var(--primary-text)' }}>
              Skills: {r.volunteer_skills}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'opportunity_title',
      label: 'Opportunity',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 500 }}>{r.opportunity_title}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {r.event_date?.slice(0, 10)}
          </div>
        </div>
      ),
    },
    {
      key: 'motivation',
      label: 'Motivation',
      render: (r) => (
        <span style={{ fontSize: '0.84rem' }}>
          {r.motivation.length > 90 ? `${r.motivation.slice(0, 90)}...` : r.motivation}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        r.status === 'Pending' ? (
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => openReviewModal(r, 'Approved')}
            >
              <Check size={14} />
              Approve
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => openReviewModal(r, 'Rejected')}
            >
              <X size={14} />
              Reject
            </button>
          </div>
        ) : (
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {r.coordinator_remarks || 'Reviewed'}
          </span>
        ),
    },
  ];

  return (
    <DashboardLayout title="Manage Applications">
      <div className="page-header">
        <div>
          <h1>Volunteer Applications</h1>
          <p className="page-subtitle">Review applicants, verify skills, and enforce opportunity seat limits.</p>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          className="form-control"
          placeholder="Search volunteer name or email..."
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
        />
        <select
          className="form-control"
          value={filters.opportunity_id}
          onChange={(e) => setFilters((p) => ({ ...p, opportunity_id: e.target.value, page: 1 }))}
        >
          <option value="">All Opportunities</option>
          {opportunities.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title}
            </option>
          ))}
        </select>
        <select
          className="form-control"
          value={filters.status}
          onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        EmptyIcon={ClipboardList}
        emptyTitle="No applications found"
        emptyDescription="Applications matching your filters will appear here."
      />

      <Pagination
        pagination={pagination}
        onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
      />

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`${reviewStatus === 'Approved' ? 'Approve' : 'Reject'} Application`}
      >
        <form onSubmit={handleReviewSubmit}>
          <p style={{ marginTop: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Volunteer: <strong>{reviewTarget?.volunteer_name}</strong> for{' '}
            <strong>{reviewTarget?.opportunity_title}</strong>
          </p>
          <FormInput
            label="Coordinator Remarks"
            name="remarks"
            as="textarea"
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Add shift instructions or feedback..."
          />
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setReviewTarget(null)}>
              Cancel
            </button>
            <button
              type="submit"
              className={`btn ${reviewStatus === 'Approved' ? 'btn-primary' : 'btn-danger'}`}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : `Confirm ${reviewStatus}`}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageApplicationsPage;
