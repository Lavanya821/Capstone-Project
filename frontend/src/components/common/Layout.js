import React, { useState } from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Layout.css';

const NAV = [
  { to: '/',          label: 'Home',       icon: '🏠' },
  { to: '/ask',       label: 'Ask',        icon: '❓' },
  { to: '/chat',      label: 'Chat',       icon: '💬' },
  { to: '/dashboard', label: 'Analytics',  icon: '📊', roles: ['ADMIN','MODERATOR'] },
  { to: '/admin',     label: 'Admin',      icon: '🛡️', roles: ['ADMIN'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = NAV.filter(n => !n.roles || n.roles.includes(user?.role));

  return (
    <div className="layout">
      {/* Top Navbar */}
      <header className="topbar">
        <div className="topbar-left">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(s => !s)}>☰</button>
          <Link to="/" className="brand">
            <span className="brand-logo">⚡</span>
            <span className="brand-name">DoConnect<span className="brand-ai"> AI</span></span>
          </Link>
        </div>
        <div className="topbar-right">
          <span className="user-badge">
            <span className={`role-dot role-${user?.role?.toLowerCase()}`} />
            {user?.username}
          </span>
          <Link to="/profile" className="btn btn-ghost btn-sm">Profile</Link>
          <button onClick={handleLogout} className="btn btn-ghost btn-sm">Logout</button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {sidebarOpen && (
          <div className="sidebar-footer">
            <div className="sidebar-user">
              <div className="avatar">{user?.username?.[0]?.toUpperCase()}</div>
              <div>
                <div className="sidebar-username">{user?.username}</div>
                <div className={`sidebar-role role-text-${user?.role?.toLowerCase()}`}>{user?.role}</div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
