import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarHeart,
  Clock,
  CheckCircle2,
  XCircle,
  Gift,
  PackageCheck,
  Truck,
  PlusCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import SummaryList from '../../components/SummaryList';
import LoadingSpinner from '../../components/LoadingSpinner';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const CoordinatorDashboard = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/dashboard/coordinator');
        setData(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load coordinator dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  if (loading) {
    return (
      <DashboardLayout title="Coordinator Dashboard">
        <LoadingSpinner message="Loading coordinator summary..." />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const appSummary = (data?.charts?.applicationsByStatus || []).map((a) => ({
    label: a.status,
    count: a.count,
  }));
  const donSummary = (data?.charts?.donationsByStatus || []).map((d) => ({
    label: d.status,
    count: d.count,
  }));

  return (
    <DashboardLayout title="Coordinator Dashboard">
      <div className="page-header">
        <div>
          <h1>Coordinator Overview</h1>
          <p className="page-subtitle">Manage volunteering events, volunteer approvals, and donation logistics.</p>
        </div>
        <Link to="/coordinator/opportunities/new" className="btn btn-primary">
          <PlusCircle size={16} />
          Create Opportunity
        </Link>
      </div>

      <div className="stats-grid">
        <DashboardCard title="Opportunities Created" value={stats.total_opportunities} icon={CalendarHeart} />
        <DashboardCard title="Open Opportunities" value={stats.open_opportunities} icon={CalendarHeart} />
        <DashboardCard
          title="Pending Applications"
          value={stats.pending_applications}
          icon={Clock}
          color="#d97706"
          bg="#fef3c7"
        />
        <DashboardCard title="Approved Volunteers" value={stats.approved_volunteers} icon={CheckCircle2} />
        <DashboardCard
          title="Rejected Applications"
          value={stats.rejected_applications}
          icon={XCircle}
          color="#dc2626"
          bg="#fee2e2"
        />
        <DashboardCard
          title="Total Donation Pledges"
          value={stats.total_donations}
          icon={Gift}
          color="#2563eb"
          bg="#dbeafe"
        />
        <DashboardCard
          title="Pending Collections"
          value={stats.pending_collections}
          icon={Clock}
          color="#d97706"
          bg="#fef3c7"
        />
        <DashboardCard title="Collected Donations" value={stats.collected_donations} icon={PackageCheck} />
        <DashboardCard title="Distributed Donations" value={stats.distributed_donations} icon={Truck} />
      </div>

      <div className="charts-grid">
        <SummaryList title="Applications by Status" items={appSummary} />
        <SummaryList title="Donations by Status" items={donSummary} />
      </div>
    </DashboardLayout>
  );
};

export default CoordinatorDashboard;
