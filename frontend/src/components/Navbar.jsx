import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';

const Navbar = ({ onSearch, onOpenAuth }) => {
  const [query, setQuery] = useState('');
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Watch for auth changes in localStorage
  useEffect(() => {
    const checkUser = () => {
      const storedUser = localStorage.getItem('user_info');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        setUser(null);
      }
    };

    // Initial check
    checkUser();

    // Listen to storage events to keep auth state sync'd
    window.addEventListener('storage', checkUser);
    // Listen to custom event for login/logout in the same tab
    window.addEventListener('auth-change', checkUser);

    return () => {
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('auth-change', checkUser);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    if (location.pathname !== '/') {
      // Navigate to home page with query
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
    } else if (onSearch) {
      onSearch(query.trim());
    }
  };

  // Sync navbar search input with URL query param if present
  useEffect(() => {
    if (location.pathname === '/') {
      const params = new URLSearchParams(location.search);
      const searchParam = params.get('search');
      if (searchParam) {
        setQuery(searchParam);
      } else {
        setQuery('');
      }
    } else {
      setQuery('');
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_info');
    setUser(null);
    // Notify application
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  };

  return (
    <nav className="navbar glass-panel">
      <NavLink to="/" className="nav-logo">
        <svg 
          width="28" 
          height="28" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="url(#indigoCyan)" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          style={{ marginRight: '4px' }}
        >
          <defs>
            <linearGradient id="indigoCyan" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent-primary)" />
              <stop offset="100%" stopColor="var(--accent-secondary)" />
            </linearGradient>
          </defs>
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
        <span>NewsAI</span>
      </NavLink>

      <ul className="nav-links">
        <li>
          <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
            Home
          </NavLink>
        </li>
        <li>
          <NavLink to="/summaries" className={({ isActive }) => isActive ? 'active' : ''}>
            My Summaries
          </NavLink>
        </li>
      </ul>

      <form className="nav-search-form" onSubmit={handleSearchSubmit}>
        <input 
          type="text" 
          className="nav-search-input" 
          placeholder="Search news articles..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="nav-search-btn" aria-label="Search">
          <svg 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </button>
      </form>

      <div className="nav-actions">
        {user ? (
          <>
            <div className="user-badge">
              <svg 
                width="14" 
                height="14" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2.5"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Hi, <strong>{user.username}</strong></span>
            </div>
            <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
              Sign Out
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={onOpenAuth} style={{ padding: '0.45rem 1.1rem', fontSize: '0.85rem' }}>
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
