import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Clock, CheckCircle2, XCircle, Gift, PackageCheck, Truck } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import DashboardCard from '../../components/DashboardCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const VolunteerDashboard = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/dashboard/volunteer');
        setData(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load volunteer dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  if (loading) {
    return (
      <DashboardLayout title="Volunteer Dashboard">
        <LoadingSpinner message="Loading your dashboard..." />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};

  return (
    <DashboardLayout title="Volunteer & Donor Dashboard">
      <div className="page-header">
        <div>
          <h1>Volunteer Overview</h1>
          <p className="page-subtitle">Track your shift applications and donation contributions.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/volunteer/opportunities" className="btn btn-secondary">
            Browse Opportunities
          </Link>
          <Link to="/volunteer/donations/new" className="btn btn-primary">
            Pledge Donation
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <DashboardCard title="Total Applications" value={stats.total_applications} icon={ClipboardList} />
        <DashboardCard
          title="Pending Applications"
          value={stats.pending_applications}
          icon={Clock}
          color="#d97706"
          bg="#fef3c7"
        />
        <DashboardCard title="Approved Applications" value={stats.approved_applications} icon={CheckCircle2} />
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
        <DashboardCard title="Collected Donations" value={stats.collected_donations} icon={PackageCheck} />
        <DashboardCard title="Distributed Donations" value={stats.distributed_donations} icon={Truck} />
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Applications</h3>
            <Link to="/volunteer/applications" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
              View All
            </Link>
          </div>
          {data?.recentApplications?.length ? (
            <div style={{ display: 'grid', gap: 10 }}>
              {data.recentApplications.map((app) => (
                <div
                  key={app.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: 10,
                    borderBottom: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{app.opportunity_title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {app.event_date?.slice(0, 10)} • {app.location}
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No applications submitted yet.</p>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Donation Pledges</h3>
            <Link to="/volunteer/donations" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
              View All
            </Link>
          </div>
          {data?.recentDonations?.length ? (
            <div style={{ display: 'grid', gap: 10 }}>
              {data.recentDonations.map((don) => (
                <div
                  key={don.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: 10,
                    borderBottom: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{don.item_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {don.quantity} {don.unit} • {don.category}
                    </div>
                  </div>
                  <StatusBadge status={don.status} />
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No donation pledges yet.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default VolunteerDashboard;
