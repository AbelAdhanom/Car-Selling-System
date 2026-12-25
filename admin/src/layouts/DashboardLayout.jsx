import { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { 
  Car, LayoutDashboard, MessageSquare, LogOut, Menu, X, Calendar, DollarSign, Settings
} from 'lucide-react';
import { getAuth, clearAuth } from '../services/auth';
import { authAPI } from '../services/api';
import NotificationBell from '../components/NotificationBell';
import './DashboardLayout.css';

const DashboardLayout = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    const auth = getAuth();
    if (auth) {
      setAdmin(auth.admin);
    }
  }, []);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuth();
      navigate('/login');
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Car size={32} />
            <div>
              <div className="logo-name">Abel Car Corner</div>
              <div className="logo-tagline">Admin Dashboard</div>
            </div>
          </div>
          <button className="sidebar-close" onClick={closeSidebar}>
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink 
            to="/cars" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <Car size={20} />
            <span>Cars</span>
          </NavLink>

          <NavLink 
            to="/inquiries" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <MessageSquare size={20} />
            <span>Inquiries</span>
          </NavLink>

          <NavLink 
            to="/bookings" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <Calendar size={20} />
            <span>Bookings</span>
          </NavLink>

          <NavLink 
            to="/deals" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <DollarSign size={20} />
            <span>Sales & Deals</span>
          </NavLink>

          <div className="nav-divider"></div>

          <NavLink 
            to="/settings" 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={closeSidebar}
          >
            <Settings size={20} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          {admin && (
            <div className="admin-info">
              <div className="admin-avatar">
                {admin.name?.charAt(0).toUpperCase()}
              </div>
              <div className="admin-details">
                <div className="admin-name">{admin.name}</div>
                <div className="admin-email">{admin.email}</div>
              </div>
            </div>
          )}
          <button className="btn btn-outline" onClick={handleLogout} style={{ width: '100%' }}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <header className="top-bar">
          <button className="menu-btn" onClick={toggleSidebar}>
            <Menu size={24} />
          </button>
          <div className="top-bar-title">
            <h2>Abel Car Corner Admin</h2>
          </div>
          <div className="top-bar-actions">
            <NotificationBell />
            {admin && (
              <span className="welcome-text">Welcome, {admin.name}</span>
            )}
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>

      {/* Overlay */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={closeSidebar}></div>
      )}
    </div>
  );
};

export default DashboardLayout;
