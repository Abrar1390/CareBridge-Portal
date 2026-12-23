import { Link } from 'react-router-dom';
import { CalendarHeart, PackageCheck, ShieldCheck, ArrowRight, Users } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';

const LandingPage = () => {
  return (
    <div>
      <PublicNavbar />
      <section className="hero">
        <div className="hero-inner">
          <div>
            <span
              className="badge badge-green"
              style={{ marginBottom: 14, fontSize: '0.8rem', padding: '5px 12px' }}
            >
              Community Volunteer &amp; Donation Coordination Portal
            </span>
            <h1>Connecting Volunteers, Donors &amp; Nonprofits for Real Impact</h1>
            <p>
              Discover local volunteering shifts, pledge essential goods, and track every step from
              application approval to donation distribution in one transparent platform.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/opportunities" className="btn btn-primary">
                Browse Opportunities
                <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn btn-secondary hero-secondary">
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn btn-secondary hero-secondary"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
              >
                Sign Up
              </Link>
            </div>
          </div>

          <div
            className="card"
            style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.16)', color: '#fff' }}
          >
            <h3 style={{ marginTop: 0, marginBottom: 16 }}>Platform Highlights</h3>
            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <CalendarHeart size={22} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Structured Volunteer Shifts</strong>
                  <p style={{ margin: '2px 0 0', fontSize: '0.88rem', color: '#cbd5e1' }}>
                    Real-time seat capacity tracking and instant application status updates.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <PackageCheck size={22} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>End-to-End Donation Tracking</strong>
                  <p style={{ margin: '2px 0 0', fontSize: '0.88rem', color: '#cbd5e1' }}>
                    Monitor pledges from confirmation and collection scheduling to final distribution.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <ShieldCheck size={22} color="#4ade80" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Role-Based Governance</strong>
                  <p style={{ margin: '2px 0 0', fontSize: '0.88rem', color: '#cbd5e1' }}>
                    Dedicated dashboards for Administrators, Nonprofit Coordinators, and Volunteers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-content" style={{ paddingTop: 48, paddingBottom: 56 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: '1.6rem' }}>How the Portal Works</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Built for transparent coordination across communities and relief teams.
          </p>
        </div>

        <div className="cards-grid">
          <div className="card">
            <Users size={26} color="#16a34a" />
            <h3 style={{ margin: '12px 0 6px' }}>1. Volunteers &amp; Donors</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Register online, search opportunities by skills or location, apply for shifts, and
              pledge food, clothing, books, or medical supplies.
            </p>
          </div>
          <div className="card">
            <CalendarHeart size={26} color="#16a34a" />
            <h3 style={{ margin: '12px 0 6px' }}>2. Nonprofit Coordinators</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Publish events with strict seat limits, review volunteer applications, and coordinate
              donation pickups and distribution.
            </p>
          </div>
          <div className="card">
            <ShieldCheck size={26} color="#16a34a" />
            <h3 style={{ margin: '12px 0 6px' }}>3. Portal Administrators</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              View clear participation and donation-fulfillment summaries across the portal.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
