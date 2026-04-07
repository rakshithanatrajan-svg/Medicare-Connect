import React, { useState } from 'react';
import './Sidebar.css';

export default function Sidebar({ nav, active, onNav, user, logout, unread, role }) {
  const [open, setOpen] = useState(false);

  const handleNav = (id) => {
    onNav(id);
    setOpen(false);
  };

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        className="sidebar-toggle"
        onClick={() => setOpen(p => !p)}
        aria-label="Toggle menu"
      >
        {open ? '✕' : '☰'}
      </button>

      {/* Overlay */}
      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}

      <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <div className="sidebar__brand-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div className="sidebar__brand-name">MediCare<b>Connect</b></div>
            <div className="sidebar__brand-sub">Healthcare Platform</div>
          </div>
        </div>

        <div className="sidebar__user">
          <div className="sidebar__user-avatar">{user?.name?.[0]}</div>
          <div>
            <div className="sidebar__user-name">{user?.name}</div>
            <span className={`sidebar__user-role sidebar__user-role--${role}`}>
              {role === 'doctor' ? '👨‍⚕️ Doctor' : '🏥 Patient'}
            </span>
          </div>
        </div>

        <nav className="sidebar__nav">
          {nav.map(item => (
            <button
              key={item.id}
              className={`sidebar__link ${active === item.id ? 'sidebar__link--active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              <span className="sidebar__link-icon">{item.icon}</span>
              <span className="sidebar__link-label">{item.label}</span>
              {item.id === 'messages' && unread > 0 && (
                <span className="sidebar__badge">{unread}</span>
              )}
            </button>
          ))}
        </nav>

        <button className="sidebar__logout" onClick={logout}>
          <span>→</span> Sign Out
        </button>
      </aside>
    </>
  );
}