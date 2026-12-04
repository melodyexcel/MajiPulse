
import {
  LayoutDashboard,
  FileText,
  MapPin,
  Store,
  LogOut,
  LogIn,
  Waves,
  GitCompareArrows,
} from 'lucide-react';

import { NavLink, useNavigate } from 'react-router-dom';

function Sidebar() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: 'Water Reports',
      path: '/reports',
      icon: FileText,
    },
    {
      name: 'Water Points',
      path: '/water-points',
      icon: MapPin,
    },
    {
	  name: 'Compare Areas',
	  path: '/comparison',
	  icon: GitCompareArrows,
	},
    {
      name: 'Vendors',
      path: '/vendors',
      icon: Store,
    },
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Waves size={25} />
        </div>

        <div className="sidebar-brand">
          <h2>MajiPulse</h2>
          <span>WATER INTELLIGENCE</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">MAIN MENU</span>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

          {isLoggedIn && (
            <NavLink
              to="/vendor-dashboard"
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Store size={19} />
              <span>Vendor Dashboard</span>
            </NavLink>
          )}
        </nav>
      </div>

      <div className="sidebar-footer">

        <div className="sidebar-community">
          <Waves size={17} />
          <span>Community powered.</span>
        </div>

        <span className="sidebar-version">MajiPulse v1.0</span>

        {isLoggedIn ? (
          <button
            className="sidebar-auth-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        ) : (
          <button
            className="sidebar-auth-button"
            onClick={() => navigate('/login')}
          >
            <LogIn size={18} />
            <span>Login</span>
          </button>
        )}

      </div>
    </aside>
  );
}

export default Sidebar;
