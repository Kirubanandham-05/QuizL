import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', icon: '⬡', label: 'Dashboard' },
  { to: '/quiz',      icon: '◈', label: 'Take Quiz' },
  { to: '/history',   icon: '◎', label: 'History' },
  { to: '/leaderboard', icon: '◉', label: 'Leaderboard' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.username?.slice(0, 2).toUpperCase() || '??';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">code<span>quiz</span></div>

        <nav className="nav-section">
          <div className="nav-label">Menu</div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.username}</div>
              <div className="user-xp">{user?.xp || 0} XP</div>
            </div>
            <button className="logout-btn" onClick={handleLogout} title="Logout">⏻</button>
          </div>
        </div>
      </aside>

      <main className="main-content page-enter">
        <Outlet />
      </main>
    </div>
  );
}
