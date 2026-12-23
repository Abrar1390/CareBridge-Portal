import { Link } from 'react-router-dom';
import { HeartHandshake, LayoutDashboard, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForRole } from './ProtectedRoute';

const PublicNavbar = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="public-nav">
      <div className="public-nav-inner">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: '1.05rem' }}>
          <span className="sidebar-brand-icon">
            <HeartHandshake size={20} />
          </span>
          <span>CareBridge Portal</span>
        </Link>

        <nav className="public-nav-links" aria-label="Public Navigation">
          <Link to="/opportunities" className="btn btn-ghost">
            Opportunities
          </Link>
          {isAuthenticated ? (
            <Link to={getDashboardPathForRole(user.role)} className="btn btn-primary">
              <LayoutDashboard size={16} />
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                <LogIn size={16} />
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary"><UserPlus size={16} />Sign Up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default PublicNavbar;
