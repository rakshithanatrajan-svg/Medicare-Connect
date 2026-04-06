import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { patientAPI, uploadAPI } from '../utils/api';
import Sidebar from '../components/Sidebar';
import ChatBot from '../components/ChatBot';
import Toast from '../components/Toast';
import ProfileModal from '../components/ProfileModal';
import Overview from '../components/patient/Overview';
import Appointments from '../components/patient/Appointments';
import Prescriptions from '../components/patient/Prescriptions';
import Reminders from '../components/patient/Reminders';
import Reports from '../components/patient/Reports';
import Vitals from '../components/patient/Vitals';
import Messages from '../components/patient/Messages';
import ContactForm from '../components/patient/ContactForm';
import './Dashboard.css';

const NAV = [
  { id: 'overview', label: 'Overview', icon: '⊞' },
  { id: 'appointments', label: 'Appointments', icon: '📅' },
  { id: 'prescriptions', label: 'Prescriptions', icon: '💊' },
  { id: 'reminders', label: 'Medicine Reminders', icon: '⏰' },
  { id: 'reports', label: 'My Reports', icon: '📋' },
  { id: 'vitals', label: 'Vitals Tracker', icon: '❤️' },
  { id: 'messages', label: 'Messages', icon: '💬' },
  { id: 'contact', label: 'Contact / Volunteer', icon: '📞' },
];

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const [page, setPage] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const d = await patientAPI.dashboard();
      setData(d);
    } catch (e) { addToast(e.message, 'error'); }
    finally { setLoading(false); }
  }, [addToast]);

  useEffect(() => { refresh(); }, [refresh]);

  if (loading) return (
    <div className="dash-loading">
      <div className="spinner spinner-dark" style={{ width: 32, height: 32 }} />
      <p>Loading your health dashboard...</p>
    </div>
  );

  const props = { data, refresh, addToast, user };

  return (
    <div className="dashboard-layout">
      <Sidebar
        nav={NAV}
        active={page}
        onNav={setPage}
        user={user}
        logout={logout}
        unread={data?.unreadMessages || 0}
        role="patient"
      />

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <div className="dashboard-topbar__left">
            <h2 className="dashboard-topbar__title">
              {NAV.find(n => n.id === page)?.icon} {NAV.find(n => n.id === page)?.label}
            </h2>
            <span className="dashboard-topbar__sub">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
          <div className="dashboard-topbar__right">
            <button className="btn btn-ghost btn-sm" onClick={() => setChatOpen(true)}>
              🤖 AI Assistant
            </button>
            <div
              className="topbar-avatar"
              onClick={() => setProfileOpen(true)}
              style={{ cursor: 'pointer' }}
              title="View Profile"
            >
              {user.name?.[0]}
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          {page === 'overview' && <Overview {...props} onNav={setPage} />}
          {page === 'appointments' && <Appointments {...props} />}
          {page === 'prescriptions' && <Prescriptions {...props} />}
          {page === 'reminders' && <Reminders {...props} />}
          {page === 'reports' && <Reports {...props} />}
          {page === 'vitals' && <Vitals {...props} />}
          {page === 'messages' && <Messages {...props} />}
          {page === 'contact' && <ContactForm {...props} />}
        </div>
      </main>

      {chatOpen && <ChatBot onClose={() => setChatOpen(false)} user={user} />}
      {profileOpen && (
        <ProfileModal
          user={user}
          data={data}
          onClose={() => setProfileOpen(false)}
          addToast={addToast}
          refresh={refresh}
        />
      )}

      <div className="toast-wrap">
        {toasts.map(t => <Toast key={t.id} {...t} onClose={() => setToasts(p => p.filter(x => x.id !== t.id))} />)}
      </div>

      {!chatOpen && (
        <button className="chat-fab" onClick={() => setChatOpen(true)} title="AI Assistant">🤖</button>
      )}
    </div>
  );
}