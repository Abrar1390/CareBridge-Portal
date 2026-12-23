import { Menu, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ title, onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <span className="topbar-title">{title}</span>
      </div>

      <div className="topbar-right">
        <Link to="/profile" className="user-pill">
          <User size={16} color="#475569" />
          <span style={{ fontWeight: 600 }}>{user?.full_name}</span>
          <span className="role-chip">{user?.role}</span>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
