import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import './Sidebar.css';

const mainNavItems = [
  {
    to: '/',
    label: 'Home',
    end: true,
    icon: (
      <svg viewBox="0 0 24 24" className="nav-svg-icon" aria-hidden="true">
        <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z" fill="#e8b89a" />
        <path d="M12 2.2L2 10.4l1.3 1.6L12 4.8l8.7 7.2 1.3-1.6L12 2.2z" fill="#d9534f" />
        <rect x="9.8" y="15" width="4.4" height="6" rx="0.5" fill="#8d5524" />
        <rect x="5.5" y="12" width="3" height="3" rx="0.4" fill="#7ec8e3" />
      </svg>
    ),
  },
  {
    to: '/tests',
    label: 'Tests',
    icon: (
      <svg viewBox="0 0 24 24" className="nav-svg-icon" aria-hidden="true">
        <path
          d="M12 3C6.48 3 2 6.8 2 11.5c0 2.38 1.15 4.53 3 6.08V21l3.6-1.95c1.07.3 2.22.45 3.4.45 5.52 0 10-3.8 10-8.5S17.52 3 12 3z"
          fill="#e5e7eb"
        />
        <circle cx="8.2" cy="11.5" r="1.2" fill="#4b5563" />
        <circle cx="12" cy="11.5" r="1.2" fill="#4b5563" />
        <circle cx="15.8" cy="11.5" r="1.2" fill="#4b5563" />
      </svg>
    ),
  },
  {
    to: '/ai-test',
    label: 'Test Level by AI',
    icon: (
      <svg viewBox="0 0 24 24" className="nav-svg-icon" aria-hidden="true">
        <path
          d="M12 2l2.1 5.6L20 9.7l-5.9 2.1L12 17.5l-2.1-5.7L4 9.7l5.9-2.1L12 2z"
          fill="#a78bfa"
        />
        <path
          d="M19 16l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5z"
          fill="#f59e0b"
        />
      </svg>
    ),
  },
  {
    to: '/courses',
    label: 'Courses',
    icon: (
      <svg viewBox="0 0 24 24" className="nav-svg-icon" aria-hidden="true">
        <rect x="3" y="4" width="14" height="4.2" rx="1" fill="#4ade80" />
        <rect x="5" y="9.5" width="15" height="4.2" rx="1" fill="#f87171" />
        <rect x="4" y="15" width="14" height="4.2" rx="1" fill="#60a5fa" />
        <rect x="3" y="4.8" width="2.5" height="2.6" fill="#bbf7d0" />
        <rect x="5" y="10.3" width="2.5" height="2.6" fill="#fecaca" />
        <rect x="4" y="15.8" width="2.5" height="2.6" fill="#bfdbfe" />
      </svg>
    ),
  },
  {
    to: '/about',
    label: 'About',
    icon: (
      <svg viewBox="0 0 24 24" className="nav-svg-icon" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="4" fill="#3b82f6" />
        <circle cx="12" cy="8" r="1.35" fill="#ffffff" />
        <rect x="10.9" y="10.8" width="2.2" height="6.2" rx="1" fill="#ffffff" />
      </svg>
    ),
  },
  {
    to: '/contact',
    label: 'Contact',
    icon: (
      <svg viewBox="0 0 24 24" className="nav-svg-icon" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" fill="#f3f4f6" />
        <path
          d="M4 7l8 5.5L20 7"
          fill="none"
          stroke="#9ca3af"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

const bottomNavItems = [
  {
    to: '/profile',
    label: 'Profile',
    icon: (
      <svg viewBox="0 0 24 24" className="nav-svg-icon" aria-hidden="true">
        <circle cx="12" cy="8.2" r="4" fill="#6353a3" />
        <path
          d="M4.5 20c0-3.8 3.36-6.5 7.5-6.5s7.5 2.7 7.5 6.5"
          fill="#6353a3"
        />
      </svg>
    ),
  },
  {
    to: '/settings',
    label: 'Settings',
    icon: (
      <svg viewBox="0 0 24 24" className="nav-svg-icon" aria-hidden="true">
        <path
          d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.26.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"
          fill="#9ca3af"
        />
      </svg>
    ),
  },
];

function BrandLogo() {
  return (
    <div className="sidebar-brand">
      <svg viewBox="0 0 28 24" className="brand-cap-icon" aria-hidden="true">
        <path d="M14 2L1 8.5L14 15L27 8.5L14 2Z" fill="#312b54" stroke="#5b528c" strokeWidth="1" />
        <path d="M6 11.5V17C6 19.2 9.6 21 14 21C18.4 21 22 19.2 22 17V11.5L14 15.5L6 11.5Z" fill="#231e3d" />
        <path d="M24 10V17.5" stroke="#8a7bf8" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="18.2" r="1.3" fill="#8a7bf8" />
      </svg>
      <span className="brand-text">
        <span className="brand-lingua">Lingua</span>
        <span className="brand-learn">Learn</span>
      </span>
    </div>
  );
}

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useApp();

  const closeSidebar = () => setIsOpen(false);
  const toggleSidebar = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <header className="topbar">
        <button
          type="button"
          className={`sidebar-toggle-btn ${isOpen ? 'is-open' : ''}`}
          onClick={toggleSidebar}
          aria-label={isOpen ? t('Close navigation menu') : t('Open navigation menu')}
          aria-expanded={isOpen}
        >
          <span className="hamburger-lines" aria-hidden="true">
            <span className="hamburger-line line-1" />
            <span className="hamburger-line line-2" />
            <span className="hamburger-line line-3" />
          </span>
        </button>

        <BrandLogo />
      </header>

      <div
        className={`sidebar-backdrop ${isOpen ? 'is-visible' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}
        aria-hidden={!isOpen}
      >
        <div className="sidebar-header">
          <BrandLogo />
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={closeSidebar}
            aria-label={t('Close navigation menu')}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="6" y1="18" x2="18" y2="6" />
            </svg>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label={t('Main navigation')}>
          <div className="sidebar-nav-group">
            {mainNavItems.map((item, index) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                style={{ '--item-index': index }}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                <span className="sidebar-link-icon">{item.icon}</span>
                <span className="sidebar-link-label">{t(item.label)}</span>
              </NavLink>
            ))}
          </div>

          <div className="sidebar-nav-bottom">
            <div className="sidebar-divider" aria-hidden="true" />
            <div className="sidebar-nav-group">
              {bottomNavItems.map((item, index) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={closeSidebar}
                  style={{ '--item-index': mainNavItems.length + index }}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                  }
                >
                  <span className="sidebar-link-icon">{item.icon}</span>
                  <span className="sidebar-link-label">{t(item.label)}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}
