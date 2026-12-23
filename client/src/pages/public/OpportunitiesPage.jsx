import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Users, Search } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import Pagination from '../../components/Pagination';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const OpportunitiesPage = ({ insideDashboard = false }) => {
  const toast = useToast();
  const [opportunities, setOpportunities] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    location: '',
    skill: '',
    status: insideDashboard ? '' : 'Open',
    date: '',
    page: 1,
  });

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 9 };
      if (filters.search) params.search = filters.search;
      if (filters.location) params.location = filters.location;
      if (filters.skill) params.skill = filters.skill;
      if (filters.status) params.status = filters.status;
      if (filters.date) params.date = filters.date;

      const res = await api.get('/opportunities', { params });
      setOpportunities(res.data.data.items);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load opportunities.'));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value, page: 1 }));
  };

  const resetFilters = () => {
    setFilters({ search: '', location: '', skill: '', status: '', date: '', page: 1 });
  };

  const content = (
    <>
      <div className="page-header">
        <div>
          <h1>Volunteering Opportunities</h1>
          <p className="page-subtitle">
            Search upcoming community drives by title, location, skills, or event date.
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          name="search"
          className="form-control"
          placeholder="Search title or description..."
          value={filters.search}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="location"
          className="form-control"
          placeholder="Filter by location..."
          value={filters.location}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="skill"
          className="form-control"
          placeholder="Required skill..."
          value={filters.skill}
          onChange={handleFilterChange}
        />
        <select
          name="status"
          className="form-control"
          value={filters.status}
          onChange={handleFilterChange}
        >
          <option value="">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Full">Full</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <input
          type="date"
          name="date"
          className="form-control"
          value={filters.date}
          onChange={handleFilterChange}
        />
        <button type="button" className="btn btn-secondary" onClick={resetFilters}>
          Reset
        </button>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading opportunities..." />
      ) : opportunities.length === 0 ? (
        <div className="empty-state">
          <Search size={36} color="#94a3b8" />
          <h3>No matching opportunities found</h3>
          <p style={{ margin: 0 }}>Try clearing some filters or check back later for new events.</p>
        </div>
      ) : (
        <>
          <div className="cards-grid">
            {opportunities.map((opp) => (
              <div key={opp.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{opp.title}</h3>
                  <StatusBadge status={opp.status} />
                </div>

                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', flex: 1 }}>
                  {opp.description.length > 130 ? `${opp.description.slice(0, 130)}...` : opp.description}
                </p>

                <div style={{ display: 'grid', gap: 6, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={15} color="#16a34a" />
                    <span>{opp.location}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={15} color="#16a34a" />
                    <span>{opp.event_date?.slice(0, 10)}</span>
                    <Clock size={15} color="#16a34a" style={{ marginLeft: 8 }} />
                    <span>
                      {opp.start_time?.slice(0, 5)} - {opp.end_time?.slice(0, 5)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={15} color="#16a34a" />
                    <span>
                      <strong>{opp.available_seats}</strong> of {opp.capacity} seats available
                    </span>
                  </div>
                </div>

                {opp.required_skills && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <strong>Skills:</strong> {opp.required_skills}
                  </div>
                )}

                <Link
                  to={insideDashboard ? `/volunteer/opportunities/${opp.id}` : `/opportunities/${opp.id}`}
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 4 }}
                >
                  View Details &amp; Apply
                </Link>
              </div>
            ))}
          </div>

          <Pagination
            pagination={pagination}
            onPageChange={(newPage) => setFilters((prev) => ({ ...prev, page: newPage }))}
          />
        </>
      )}
    </>
  );

  if (insideDashboard) {
    return <DashboardLayout title="Browse Opportunities">{content}</DashboardLayout>;
  }

  return (
    <div>
      <PublicNavbar />
      <main className="page-content">{content}</main>
    </div>
  );
};

export default OpportunitiesPage;
