import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="nav">
      <div className="nav-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <h2 style={{ color: '#4F46E5', margin: 0 }}>AI Interview Coach</h2>
          <div className="nav-links">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              Dashboard
            </Link>
            <Link to="/analytics" className={`nav-link ${isActive('/analytics') ? 'active' : ''}`}>
              Analytics
            </Link>
            {(user.role === 'recruiter' || user.role === 'admin') && (
              <Link to="/recruiter" className={`nav-link ${isActive('/recruiter') ? 'active' : ''}`}>
                Recruiter
              </Link>
            )}
          </div>
        </div>
        <div className="nav-links">
          {user.subscription === 'free' && (
            <Link to="/premium" className="nav-link" style={{ color: '#4F46E5' }}>
              Upgrade to Premium
            </Link>
          )}
          <span style={{ color: '#6B7280' }}>
            {user.name} ({user.subscription})
          </span>
          <button onClick={onLogout} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
