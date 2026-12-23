import { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  Shield,
  CalendarHeart,
  ClipboardList,
  CheckCircle2,
  Gift,
  PackageCheck,
  Truck,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import SummaryList from '../../components/SummaryList';
import LoadingSpinner from '../../components/LoadingSpinner';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminDashboard = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/dashboard/admin');
        setData(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load admin dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard">
        <LoadingSpinner message="Loading platform summary..." />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const donationsByCat = (data?.charts?.donationsByCategory || []).map((d) => ({
    label: d.category,
    count: d.count,
  }));
  const oppsByStatus = (data?.charts?.opportunitiesByStatus || []).map((o) => ({
    label: o.status,
    count: o.count,
  }));

  return (
    <DashboardLayout title="Administrator Dashboard">
      <div className="page-header">
        <div>
          <h1>Platform Summary</h1>
          <p className="page-subtitle">Real-time PostgreSQL totals across users, opportunities, and donations.</p>
        </div>
      </div>

      <div className="stats-grid">
        <DashboardCard title="Total Users" value={stats.total_users} icon={Users} />
        <DashboardCard title="Total Volunteers" value={stats.total_volunteers} icon={UserCheck} />
        <DashboardCard
          title="Total Coordinators"
          value={stats.total_coordinators}
          icon={Shield}
          color="#2563eb"
          bg="#dbeafe"
        />
        <DashboardCard title="Total Opportunities" value={stats.total_opportunities} icon={CalendarHeart} />
        <DashboardCard title="Total Applications" value={stats.total_applications} icon={ClipboardList} />
        <DashboardCard title="Approved Volunteers" value={stats.approved_volunteers} icon={CheckCircle2} />
        <DashboardCard
          title="Donation Pledges"
          value={stats.total_donations}
          icon={Gift}
          color="#d97706"
          bg="#fef3c7"
        />
        <DashboardCard title="Collected Donations" value={stats.collected_donations} icon={PackageCheck} />
        <DashboardCard title="Distributed Donations" value={stats.distributed_donations} icon={Truck} />
      </div>

      <div className="charts-grid">
        <SummaryList title="Donations by Category" items={donationsByCat} />
        <SummaryList title="Opportunities by Status" items={oppsByStatus} />
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
