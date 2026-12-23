import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarHeart,
  ClipboardList,
  PackageCheck,
  Gift,
  PlusCircle,
  UserCircle,
  HeartHandshake,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_MENUS = {
  volunteer: [
    { label: 'Dashboard', to: '/volunteer/dashboard', icon: LayoutDashboard },
    { label: 'Browse Opportunities', to: '/volunteer/opportunities', icon: CalendarHeart },
    { label: 'My Applications', to: '/volunteer/applications', icon: ClipboardList },
    { label: 'My Donations', to: '/volunteer/donations', icon: Gift },
    { label: 'Pledge Donation', to: '/volunteer/donations/new', icon: PlusCircle },
    { label: 'My Profile', to: '/profile', icon: UserCircle },
  ],
  coordinator: [
    { label: 'Dashboard', to: '/coordinator/dashboard', icon: LayoutDashboard },
    { label: 'Manage Opportunities', to: '/coordinator/opportunities', icon: CalendarHeart },
    { label: 'Create Opportunity', to: '/coordinator/opportunities/new', icon: PlusCircle },
    { label: 'Manage Applications', to: '/coordinator/applications', icon: ClipboardList },
    { label: 'Manage Donations', to: '/coordinator/donations', icon: PackageCheck },
    { label: 'My Profile', to: '/profile', icon: UserCircle },
  ],
  admin: [
    { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'All Opportunities', to: '/admin/opportunities', icon: CalendarHeart },
    { label: 'All Applications', to: '/admin/applications', icon: ClipboardList },
    { label: 'All Donations', to: '/admin/donations', icon: PackageCheck },
    { label: 'My Profile', to: '/profile', icon: UserCircle },
  ],
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const menuItems = ROLE_MENUS[user?.role] || [];

  return (
    <>
      <div className={`sidebar-backdrop ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <span className="sidebar-brand-icon">
            <HeartHandshake size={20} />
          </span>
          <span>CareBridge Portal</span>
        </div>

        <nav className="sidebar-nav" aria-label="Sidebar Navigation">
          <div className="sidebar-section-label">{user?.role} Menu</div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: '100%', justifyContent: 'flex-start', color: '#cbd5e1' }}
            onClick={logout}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
