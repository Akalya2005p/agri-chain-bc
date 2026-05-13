import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navConfigs = {
  farmer: [
    { to: '/farmer', label: 'Dashboard', icon: '🏠', end: true },
    { to: '/farmer/batches', label: 'My Batches', icon: '📦' },
    { to: '/farmer/create', label: 'Create Batch', icon: '➕' },
    { to: '/farmer/transfer', label: 'Transfer Batch', icon: '🔄' },
    { to: '/farmer/profile', label: 'Profile', icon: '👤' },
  ],
  distributor: [
    { to: '/distributor', label: 'Dashboard', icon: '🏠', end: true },
    { to: '/distributor/batches', label: 'Received Batches', icon: '📦' },
    { to: '/distributor/transfer', label: 'Transfer to Retailer', icon: '🔄' },
    { to: '/distributor/profile', label: 'Profile', icon: '👤' },
  ],
  retailer: [
    { to: '/retailer', label: 'Dashboard', icon: '🏠', end: true },
    { to: '/retailer/batches', label: 'My Stock', icon: '🌾' },
    { to: '/retailer/orders', label: 'Manage Orders', icon: '📋' },
    { to: '/retailer/profile', label: 'Profile', icon: '👤' },
  ],
  consumer: [
    { to: '/consumer', label: 'Dashboard', icon: '🏠', end: true },
    { to: '/consumer/browse', label: 'Browse Products', icon: '🛒' },
    { to: '/consumer/orders', label: 'My Orders', icon: '📋' },
    { to: '/consumer/verify', label: 'Verify Product', icon: '🔍' },
    { to: '/consumer/profile', label: 'Profile', icon: '👤' },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: '🏠', end: true },
    { to: '/admin/users', label: 'Manage Users', icon: '👥' },
    { to: '/admin/batches', label: 'All Batches', icon: '📦' },
    { to: '/admin/orders', label: 'All Orders', icon: '📋' },
  ],
};

const Layout = ({ children, title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = navConfigs[user?.role] || [];
  const roleColors = { farmer: '🌾', distributor: '🚛', retailer: '🏪', consumer: '👤', admin: '⚙️' };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }} onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <span className="logo-icon">🌿</span>
          <div>
            <h2>AgriChain</h2>
            <p>Blockchain Tracking</p>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section-title">{roleColors[user?.role]} {user?.role?.toUpperCase()}</div>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="nav-item" style={{ color: '#fc8181' }}>
            <span className="icon">🚪</span> Logout
          </button>
        </div>
      </aside>

      <div className="main-content">
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ display: 'none', background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer' }} className="hamburger">☰</button>
            <h1>{title}</h1>
          </div>
          <div className="topbar-right">
            <div className="user-badge">
              <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="page-content">{children}</div>
      </div>
    </div>
  );
};

export default Layout;
