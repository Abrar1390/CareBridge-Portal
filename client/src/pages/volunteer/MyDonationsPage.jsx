import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Gift, PlusCircle, Eye } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = ['Food', 'Clothing', 'Books', 'Stationery', 'Hygiene Products', 'Medical Supplies', 'Other'];
const STATUSES = ['Pledged', 'Confirmed', 'Collection Scheduled', 'Collected', 'Distributed', 'Cancelled'];

const MyDonationsPage = () => {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', status: '', page: 1 });

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 10 };
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;
      const res = await api.get('/donations/my', { params });
      setItems(res.data.data.items);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load donations.'));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const columns = [
    { key: 'item_name', label: 'Item Name' },
    { key: 'category', label: 'Category' },
    {
      key: 'quantity',
      label: 'Quantity',
      render: (r) => `${r.quantity} ${r.unit}`,
    },
    {
      key: 'preferred_collection_date',
      label: 'Preferred Pickup',
      render: (r) => r.preferred_collection_date?.slice(0, 10),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'coordinator_remarks',
      label: 'Remarks',
      render: (r) => r.coordinator_remarks || '—',
    },
    {
      key: 'actions',
      label: 'Details',
      render: (r) => (
        <Link to={`/donations/${r.id}`} className="btn btn-secondary btn-sm">
          <Eye size={14} />
          Track
        </Link>
      ),
    },
  ];

  return (
    <DashboardLayout title="My Donations">
      <div className="page-header">
        <div>
          <h1>My Donation Pledges</h1>
          <p className="page-subtitle">Track collection and distribution progress for your pledged goods.</p>
        </div>
        <Link to="/volunteer/donations/new" className="btn btn-primary">
          <PlusCircle size={16} />
          New Donation Pledge
        </Link>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          className="form-control"
          placeholder="Search item name..."
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
        />
        <select
          className="form-control"
          value={filters.category}
          onChange={(e) => setFilters((p) => ({ ...p, category: e.target.value, page: 1 }))}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className="form-control"
          value={filters.status}
          onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={items}
        loading={loading}
        EmptyIcon={Gift}
        emptyTitle="No donation pledges yet"
        emptyDescription="Submit your first pledge to help families in need."
      />

      <Pagination
        pagination={pagination}
        onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
      />
    </DashboardLayout>
  );
};

export default MyDonationsPage;
