// components/Sidebar.js
// Navigation sidebar shown on all pages (except Login).

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function Sidebar() {
  const navigate = useNavigate();

  // Handle logout - clear session and redirect to login
  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      {/* Logo / Brand */}
      <div className="sidebar-logo">
        <h2>
          <span className="logo-icon">👥</span>
          EMS Portal
        </h2>
      </div>

      {/* Navigation Links */}
      <nav className="sidebar-nav">
        <ul>
          <li>
            {/* NavLink adds "active" class automatically when route matches */}
            <NavLink to="/dashboard">
              <span className="nav-icon">📊</span>
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/employees">
              <span className="nav-icon">👤</span>
              Employee List
            </NavLink>
          </li>
          <li>
            <NavLink to="/employees/add">
              <span className="nav-icon">➕</span>
              Add Employee
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* Bottom section - logout */}
      <div style={{ position: 'absolute', bottom: 0, width: '100%', padding: '20px' }}>
        <button 
          onClick={handleLogout}
          style={{
            background: 'rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.8)',
            border: 'none',
            padding: '10px 16px',
            borderRadius: '8px',
            cursor: 'pointer',
            width: '100%',
            fontSize: '0.875rem',
            fontFamily: 'inherit',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
