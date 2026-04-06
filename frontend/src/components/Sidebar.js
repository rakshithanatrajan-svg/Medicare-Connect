import React from 'react';
import './Sidebar.css';

export default function Sidebar({ nav, active, onNav, user, logout, unread, role }) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__brand-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <div className="sidebar__brand-name">MediCare</div>
          <div className="sidebar__brand-sub">Connect</div>
        </div>
      </div>

      <div className="sidebar__user">
        <div className="sidebar__user-avatar">{user?.name?.[0]}</div>
        <div className="sidebar__user-info">
          <div className="sidebar__user-name">{user?.name}</div>
          <div className={`sidebar__user-role sidebar__user-role--${role}`}>
            {role === 'doctor' ? '👨‍⚕️ Doctor' : '🏥 Patient'}
          </div>
        </div>
      </div>

      <nav className="sidebar__nav">
        {nav.map(item => (
          <button
            key={item.id}
            className={`sidebar__link ${active === item.id ? 'sidebar__link--active' : ''}`}
            onClick={() => onNav(item.id)}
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
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <polyline points="16 17 21 12 16 7"/>
          <line x1="21" y1="12" x2="9" y2="12"/>
        </svg>
        Sign Out
      </button>
    </aside>
  );
}
