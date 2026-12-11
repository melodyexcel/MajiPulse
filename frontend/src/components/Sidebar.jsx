import { useEffect, useState } from 'react';

import {
  LayoutDashboard,
  FileText,
  MapPin,
  Store,
  LogOut,
  LogIn,
  Waves,
  GitCompareArrows,
  Menu,
  X,
} from 'lucide-react';

import { NavLink, useNavigate, useLocation } from 'react-router-dom';

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLoggedIn = Boolean(localStorage.getItem('token'));
  const isVendor = localStorage.getItem('is_vendor') === 'true';

  // Close the phone menu whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('is_vendor');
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
    <>
      {/* Menu button: only visible on phones and small tablets */}
      <button
        className="menu-toggle"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Dark overlay behind the open menu */}
      <div
        className={`sidebar-overlay ${menuOpen ? 'show' : ''}`}
        onClick={() => setMenuOpen(false)}
      />

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>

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

            {isLoggedIn && isVendor && (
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
            
            {isLoggedIn && !isVendor && (
			  <NavLink
				to="/vendor-register"
				className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
			  >
				<Store size={19} />
				<span>Become a Vendor</span>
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
    </>
  );
}

export default Sidebar;
