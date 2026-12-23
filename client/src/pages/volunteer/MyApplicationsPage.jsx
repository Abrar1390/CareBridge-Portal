import { useEffect, useState, useCallback } from 'react';
import { ClipboardList } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const MyApplicationsPage = () => {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/applications/my', { params });
      setItems(res.data.data.items);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load applications.'));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, toast]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.patch(`/applications/${cancelTarget.id}/cancel`);
      toast.success('Application cancelled.');
      setCancelTarget(null);
      fetchApplications();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to cancel application.'));
    } finally {
      setCancelling(false);
    }
  };

  const columns = [
    { key: 'opportunity_title', label: 'Opportunity' },
    {
      key: 'event_date',
      label: 'Event Date',
      render: (r) => `${r.event_date?.slice(0, 10)} (${r.start_time?.slice(0, 5)})`,
    },
    { key: 'opportunity_location', label: 'Location' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'coordinator_remarks',
      label: 'Coordinator Remarks',
      render: (r) => r.coordinator_remarks || '—',
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        r.status === 'Pending' ? (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setCancelTarget(r)}
          >
            Cancel
          </button>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No actions</span>
        ),
    },
  ];

  return (
    <DashboardLayout title="My Applications">
      <div className="page-header">
        <div>
          <h1>My Volunteer Applications</h1>
          <p className="page-subtitle">Monitor your shift approvals and coordinator feedback.</p>
        </div>
      </div>

      <div className="filters-bar">
        <select
          className="form-control"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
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
        emptyDescription="Browse open opportunities to apply for your first shift."
      />

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel Application"
        message={`Are you sure you want to cancel your pending application for "${cancelTarget?.opportunity_title}"?`}
        confirmLabel="Yes, Cancel Application"
        loading={cancelling}
      />
    </DashboardLayout>
  );
};

export default MyApplicationsPage;
