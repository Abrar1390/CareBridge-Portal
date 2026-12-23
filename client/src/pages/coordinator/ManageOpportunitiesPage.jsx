import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit, Trash2, CalendarHeart } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const ManageOpportunitiesPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const isCoordinator = user?.role === 'coordinator';

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 10 };
      if (isCoordinator) params.mine = 'true';
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      const res = await api.get('/opportunities', { params });
      setItems(res.data.data.items);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load opportunities.'));
    } finally {
      setLoading(false);
    }
  }, [filters, isCoordinator, toast]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/opportunities/${deleteTarget.id}`);
      toast.success('Opportunity deleted.');
      setDeleteTarget(null);
      fetchOpportunities();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete opportunity.'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'location', label: 'Location' },
    {
      key: 'event_date',
      label: 'Event Date',
      render: (r) => `${r.event_date?.slice(0, 10)} (${r.start_time?.slice(0, 5)}-${r.end_time?.slice(0, 5)})`,
    },
    {
      key: 'capacity',
      label: 'Seats',
      render: (r) => `${r.approved_count} / ${r.capacity}`,
    },
    ...(user?.role === 'admin' ? [{ key: 'coordinator_name', label: 'Coordinator' }] : []),
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Link to={`/coordinator/opportunities/${r.id}/edit`} className="btn btn-secondary btn-sm">
            <Edit size={14} />
            Edit
          </Link>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(r)}>
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title={isCoordinator ? 'Manage Opportunities' : 'All Opportunities'}>
      <div className="page-header">
        <div>
          <h1>{isCoordinator ? 'My Volunteering Opportunities' : 'All Volunteering Opportunities'}</h1>
          <p className="page-subtitle">Create, update, and monitor volunteer event capacities.</p>
        </div>
        <Link to="/coordinator/opportunities/new" className="btn btn-primary">
          <PlusCircle size={16} />
          Create Opportunity
        </Link>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          className="form-control"
          placeholder="Search title..."
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
        />
        <select
          className="form-control"
          value={filters.status}
          onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}
        >
          <option value="">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Full">Full</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        EmptyIcon={CalendarHeart}
        emptyTitle="No opportunities found"
        emptyDescription="Create a new volunteering opportunity to get started."
      />

      <Pagination
        pagination={pagination}
        onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Opportunity"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will also remove associated applications.`}
        confirmLabel="Delete Opportunity"
        loading={deleting}
      />
    </DashboardLayout>
  );
};

export default ManageOpportunitiesPage;
