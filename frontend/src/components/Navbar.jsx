import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, X, Menu, Lock } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Search state
  const searchParams = new URLSearchParams(location.search);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

  // Admin authentication state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return localStorage.getItem('santheri_admin_auth') === 'true';
  });

  useEffect(() => {
    const handleAuthChange = () => {
      setIsAdminLoggedIn(localStorage.getItem('santheri_admin_auth') === 'true');
    };
    window.addEventListener('santheri-admin-auth-changed', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);
    return () => {
      window.removeEventListener('santheri-admin-auth-changed', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, []);

  // Synchronize search input with URL search param
  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
  }, [location.search]);

  // Close mobile drawer on route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    const cat = searchParams.get('category');
    const params = new URLSearchParams();
    if (cat) params.append('category', cat);
    if (val.trim()) params.append('search', val.trim());
    
    navigate(`/writing?${params.toString()}`, { replace: true });
  };

  const isWritingActive = location.pathname.startsWith('/writing');
  const isProjectsActive = location.pathname.startsWith('/projects');
  const isNotesActive = location.pathname.startsWith('/notes');
  const isAboutActive = location.pathname.startsWith('/about');

  const isWindowActive = location.pathname.startsWith('/muse-window');
  const isAdminActive = location.pathname.startsWith('/admin');

  return (
    <header className="nav" id="site-header">
      <div className="wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        {/* Brand Logo with signature blush disc & terracotta clay dot */}
        <Link to="/" className="logo" id="nav-brand-logo" aria-label="Santheri home">
          <i></i>
          <span>SANTHERI</span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="links" aria-label="Main" style={{ display: 'flex', alignItems: 'center' }}>
          <div className="desktop-nav-items" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Link 
              to="/writing" 
              className={`l ${isWritingActive ? 'on' : ''}`}
              id="nav-writing-link"
              style={{ padding: '8px 16px', borderRadius: '99px' }}
            >
              Writing
            </Link>
            <Link 
              to="/projects" 
              className={`l ${isProjectsActive ? 'on' : ''}`}
              id="nav-projects-link"
              style={{ padding: '8px 16px', borderRadius: '99px' }}
            >
              Projects
            </Link>
            <Link 
              to="/notes" 
              className={`l ${isNotesActive ? 'on' : ''}`}
              id="nav-notes-link"
              style={{ padding: '8px 16px', borderRadius: '99px' }}
            >
              Notes
            </Link>
            <Link 
              to="/about" 
              className={`l ${isAboutActive ? 'on' : ''}`}
              id="nav-about-link"
              style={{ padding: '8px 16px', borderRadius: '99px' }}
            >
              About
            </Link>

            <Link 
              to="/muse-window" 
              className={`l ${isWindowActive ? 'on' : ''}`}
              id="nav-window-link"
              style={{ padding: '8px 16px', borderRadius: '99px' }}
            >
              Window
            </Link>

            {isAdminLoggedIn && (
              <Link 
                to="/admin" 
                className={`l ${isAdminActive ? 'on' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--clay)', padding: '8px 16px', borderRadius: '99px' }}
                id="nav-admin-link"
              >
                <Lock size={12} /> Dashboard
              </Link>
            )}
          </div>

          {/* Search Pill Bar */}
          <div className="search-pill-container" style={{ display: 'flex', alignItems: 'center', marginLeft: '24px' }}>
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid var(--line)',
                borderRadius: '99px',
                padding: '9px 18px',
                color: 'var(--ink-soft)',
                fontSize: '13.5px',
                background: 'var(--surface)',
                minWidth: '220px'
              }}
              className="nav-search-wrapper"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                style={{ flexShrink: 0 }}
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="text"
                placeholder="Search stories…"
                value={searchTerm}
                onChange={handleSearchChange}
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: '13px',
                  color: 'var(--ink)',
                  width: '100%',
                  fontFamily: 'inherit'
                }}
                aria-label="Search stories"
                id="nav-search-input"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    navigate('/writing', { replace: true });
                  }}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink-soft)', padding: 0 }}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <button
            type="button"
            className="mobile-hamburger-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            id="mobile-menu-btn"
            style={{
              display: 'none',
              border: 'none',
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--ink)',
              marginLeft: '8px'
            }}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div 
          className="mobile-nav-drawer"
          style={{
            position: 'absolute',
            top: '72px',
            left: 0,
            right: 0,
            background: 'var(--bg)',
            borderBottom: '1px solid var(--line)',
            padding: '20px 24px 28px',
            boxShadow: '0 20px 40px rgba(38, 54, 47, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            zIndex: 99
          }}
        >
          {/* Mobile search */}
          <div 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              border: '1px solid var(--line)',
              borderRadius: '99px',
              padding: '10px 18px',
              background: 'var(--surface)',
              marginBottom: '10px'
            }}
          >
            <Search size={15} style={{ color: 'var(--ink-soft)' }} />
            <input
              type="text"
              placeholder="Search stories, notes, topics…"
              value={searchTerm}
              onChange={handleSearchChange}
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: '15px',
                color: 'var(--ink)',
                width: '100%'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link 
              to="/" 
              className={`l ${location.pathname === '/' ? 'on' : ''}`}
              style={{ padding: '12px 18px', fontSize: '16px', display: 'block' }}
            >
              Home
            </Link>
            <Link 
              to="/writing" 
              className={`l ${isWritingActive ? 'on' : ''}`}
              style={{ padding: '12px 18px', fontSize: '16px', display: 'block' }}
            >
              Writing
            </Link>
            <Link 
              to="/projects" 
              className={`l ${isProjectsActive ? 'on' : ''}`}
              style={{ padding: '12px 18px', fontSize: '16px', display: 'block' }}
            >
              Projects
            </Link>
            <Link 
              to="/notes" 
              className={`l ${isNotesActive ? 'on' : ''}`}
              style={{ padding: '12px 18px', fontSize: '16px', display: 'block' }}
            >
              Notes
            </Link>
            <Link 
              to="/about" 
              className={`l ${isAboutActive ? 'on' : ''}`}
              style={{ padding: '12px 18px', fontSize: '16px', display: 'block' }}
            >
              About
            </Link>
                        <Link 
              to="/muse-window" 
              className={`l ${isWindowActive ? 'on' : ''}`}
              style={{ padding: '12px 18px', fontSize: '16px', display: 'block' }}
            >
              Window
            </Link>

{isAdminLoggedIn && (
              <Link 
                to="/admin" 
                className={`l ${isAdminActive ? 'on' : ''}`}
                style={{ padding: '12px 18px', fontSize: '16px', display: 'block', color: 'var(--clay)' }}
              >
                Editorial Dashboard
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Style for responsive toggle */}
      <style>{`
        @media (max-width: 860px) {
          .desktop-nav-items {
            display: none !important;
          }
          .mobile-hamburger-toggle {
            display: inline-flex !important;
          }
          .nav-search-wrapper {
            min-width: 140px !important;
            padding: 6px 12px !important;
          }
        }
        @media (max-width: 540px) {
          .search-pill-container {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
}
